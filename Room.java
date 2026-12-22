package studio.acorn.blocks;

import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.security.*;
import java.util.*;
import java.util.concurrent.*;
import javax.crypto.Cipher;
import javax.crypto.spec.*;

public final class Room implements Closeable {
 static final int PORT=37429, LIMIT=2000000;
 static final SecureRandom RAND=new SecureRandom();
 static final class Peer {
   int slot; String pose="-"; long seen,ack; String patch="",notice="";
 }
 final Map<String,Peer> peers=new LinkedHashMap<>();
 final ThreadPoolExecutor pool=new ThreadPoolExecutor(3,4,10,TimeUnit.SECONDS,new ArrayBlockingQueue<Runnable>(6));
 final String id=UUID.randomUUID().toString();
 volatile boolean closed;
 volatile String state="WAIT",info="",answer="",outgoing="";
 volatile long serial=0,revision=0;
 volatile ServerSocket server;
 String snapshot="";
 volatile boolean exploring;
 volatile String pose="-", team="0";
 // One owner per selected item. The first active selection retains the lease.
 final Map<String,Integer> leases=new HashMap<>();
 void release(int slot){leases.values().removeIf(owner->owner==slot);}
 String claim(int slot,String row){
   release(slot);
   String[] parts=row.split("[|]",-1);
   if(exploring||parts.length!=3)return row;
   StringJoiner accepted=new StringJoiner(".");
   for(String uid:parts[2].split("[.]")){
     if(uid.matches("[a-z0-9-]{3,50}")&&!leases.containsKey(uid)){
       leases.put(uid,slot);accepted.add(uid);
     }
   }
   return parts[0]+"|"+parts[1]+"|"+accepted;
 }
 synchronized String positions(int me){
   StringBuilder out=new StringBuilder(exploring?"1":"0");
   out.append(" ").append(me).append(" 0:").append(pose);
   for(Peer p:peers.values())out.append(" ").append(p.slot).append(":").append(p.pose);
   return out.toString();
 }
 synchronized String presence(String msg){
   String[] a=msg.split(" ",3);
   if(a.length!=3||a[2].length()>4096||!a[2].matches("[-a-z0-9.,|]+"))return "0";
   Peer p=peers.get(a[1]);
   if(p==null)return "0";
   p.pose=claim(p.slot,a[2]);
   return positions(p.slot);
 }
 SecretKeySpec key;
 static String local() throws Exception {
   String alt=null;
   for(NetworkInterface n:Collections.list(NetworkInterface.getNetworkInterfaces())){
     if(!n.isUp()||n.isLoopback())continue;
     for(InetAddress ip:Collections.list(n.getInetAddresses())){
       if(!(ip instanceof Inet4Address)||!ip.isSiteLocalAddress())continue;
       if(n.getName().startsWith("wlan"))return ip.getHostAddress();
       if(n.getName().startsWith("eth")||n.getName().startsWith("ap"))alt=ip.getHostAddress();
     }
   }
   if(alt==null)throw new IOException();return alt;
 }
 void secret(String code)throws Exception{
   byte[] hash=MessageDigest.getInstance("SHA-256").digest(code.getBytes(StandardCharsets.UTF_8));
   key=new SecretKeySpec(Arrays.copyOf(hash,16),"AES");
 }
 public void host(final String first){
   pool.execute(()->{
     try{
       String ip=local();String pin=String.format(Locale.US,"%012X",RAND.nextLong()&0xffffffffffffL);
       secret(pin);publish(first);listen(ip);info=ip+" "+pin;state="HOST";
       while(!closed){
         Socket socket=server.accept();
         try{pool.execute(()->serve(socket));}catch(RejectedExecutionException ex){socket.close();}
       }
     }catch(Exception e){if(!closed)state="HOST_ERROR";}
   });
 }
 void listen(String ip)throws IOException{
   ServerSocket ss=new ServerSocket();server=ss;ss.setReuseAddress(true);
   if(closed){ss.close();throw new IOException();}
   ss.bind(new InetSocketAddress(ip,PORT),6);
 }
 synchronized void publish(String value){
   snapshot=value;revision++;
 }
 synchronized void prune(){
   Iterator<Peer> it=peers.values().iterator();
   while(it.hasNext()){Peer p=it.next();if(System.nanoTime()-p.seen>15000000000L){release(p.slot);it.remove();}}
 }
 synchronized String poll(){
   if(!state.equals("HOST"))return state;
   prune();
   for(Map.Entry<String,Peer> entry:peers.entrySet()){
     Peer p=entry.getValue();
     if(!p.patch.isEmpty())return "HOST "+(peers.size()+1)+" "+entry.getKey()+" "+p.patch;
   }
   return "HOST "+(peers.size()+1);
 }
 synchronized void acknowledge(String who,String note){
   Peer p=peers.get(who);
   if(p!=null&&!p.patch.isEmpty()){p.ack=Long.parseLong(p.patch.split(" ",2)[0]);p.patch="";p.notice=note;}
 }
 synchronized String receive(String request){
   if(request.startsWith("POS "))return presence(request);
   String[] a=request.split(" ",4);
   if(a.length!=4||!a[0].matches("[a-f0-9-]{36}"))return "BAD";
   long rev=Long.parseLong(a[1]),seq=Long.parseLong(a[2]);
   prune();Peer p=peers.get(a[0]);
   if(seq<0){if(p!=null)release(p.slot);peers.remove(a[0]);return "BYE";}
   if(p==null){if(peers.size()>=2)return "FULL";p=new Peer();p.slot=1;for(Peer other:peers.values())if(other.slot==1)p.slot=2;peers.put(a[0],p);}
   p.seen=System.nanoTime();
   if(seq>p.ack&&!a[3].isEmpty()&&p.patch.isEmpty())p.patch=seq+" "+a[3];
   return "OK "+(1+peers.size())+" "+p.ack+" "+revision+" "+(p.notice.isEmpty()?"-":p.notice)+" "+(rev==revision?"":snapshot);
 }
 void write(Socket s,String value,int direction)throws Exception{
   byte[] iv=new byte[12];RAND.nextBytes(iv);
   Cipher c=Cipher.getInstance("AES/GCM/NoPadding");
   c.init(Cipher.ENCRYPT_MODE,key,new GCMParameterSpec(128,iv));c.updateAAD(new byte[]{(byte)direction});
   byte[] data=c.doFinal(value.getBytes(StandardCharsets.UTF_8));
   if(data.length>LIMIT)throw new IOException();
   DataOutputStream out=new DataOutputStream(s.getOutputStream());
   out.writeInt(data.length);out.write(iv);out.write(data);out.flush();
 }
 String read(Socket s,int direction)throws Exception{
   DataInputStream in=new DataInputStream(s.getInputStream());int n=in.readInt();
   if(n<16||n>LIMIT)throw new IOException();
   byte[] iv=new byte[12],data=new byte[n];in.readFully(iv);in.readFully(data);
   Cipher c=Cipher.getInstance("AES/GCM/NoPadding");c.init(Cipher.DECRYPT_MODE,key,new GCMParameterSpec(128,iv));c.updateAAD(new byte[]{(byte)direction});
   return new String(c.doFinal(data),StandardCharsets.UTF_8);
 }
 void serve(Socket s){
   try{ s.setSoTimeout(3000);write(s,receive(read(s,1)),2); }
   catch(Exception ignored){}finally{try{s.close();}catch(Exception ignored){}}
 }
 String exchange(String ip,String request)throws Exception{
   try(Socket s=new Socket()){
     s.connect(new InetSocketAddress(ip,PORT),1600);s.setSoTimeout(3000);
     write(s,request,1);return read(s,2);
   }
 }
 public void join(final String ip,final String code){
   pool.execute(()->{
     try{
       if(!ip.matches("[0-9.]{7,15}")||!InetAddress.getByName(ip).isSiteLocalAddress())throw new IOException();
       secret(code);
       long next=0;
       while(!closed){
         try{
           if(answer.isEmpty() && System.nanoTime()>=next){
             next=System.nanoTime()+400000000L;
             String result=exchange(ip,id+" "+revision+" "+serial+" "+outgoing);
             if(result.equals("FULL")){state="FULL";return;}
             if(!result.startsWith("OK "))throw new IOException();
             answer=result;state="JOINED";
           }
           if(state.equals("JOINED")){
             team=exchange(ip,"POS "+id+" "+pose);
             exploring=team.startsWith("1");
           }
         }catch(Exception e){state="OFFLINE";}
         try{Thread.sleep(exploring?110:360);}catch(InterruptedException e){break;}
       }
       try{exchange(ip,id+" 0 -1 ");}catch(Exception ignored){}
     }catch(Exception e){state="INVALID";}
   });
 }
 public synchronized String command(String input){
   String[] args=input.split(" ",3);
   switch(args[0]){
     case "explore":
       if(state.equals("HOST")){
         exploring=args[1].equals("1");
         leases.clear();pose="-";for(Peer p:peers.values())p.pose="-";
       }
       break;
     case "pose":
       pose=state.equals("HOST")?claim(0,args[1]):args[1];
       return state.equals("HOST")?positions(0):team;
     case "allowed":{
       Peer p=peers.get(args[1]);
       if(p==null)return "no";
       if(args.length==3)for(String uid:args[2].split("[.]")){
         Integer owner=leases.get(uid);
         if(owner!=null&&owner!=p.slot)return "no";
       }
       return "yes";
     }
     case "status":return state+" "+info;
     case "poll":return poll();
     case "push":publish(input.substring(5));break;
     case "ack":acknowledge(args[1],args[2]);break;
     case "answer":return answer.isEmpty()?state:answer;
     case "next":
       revision=Long.parseLong(args[1]);
       if(args.length==3&&!args[2].isEmpty()){serial++;outgoing=args[2];}
       else outgoing="";
       answer="";return Long.toString(serial);
   }
   return "OK";
 }
 public void close(){
   closed=true;try{if(server!=null)server.close();}catch(Exception ignored){}
   pool.shutdownNow();
 }
}
