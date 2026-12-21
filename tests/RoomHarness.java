package studio.acorn.blocks;
import java.net.*;
import java.io.*;
import java.util.*;
public class RoomHarness {
 public static void main(String[] args)throws Exception{
   final Room[] rooms=new Room[4];
   final java.util.concurrent.atomic.AtomicBoolean down=new java.util.concurrent.atomic.AtomicBoolean(false);
   BufferedReader in=new BufferedReader(new InputStreamReader(System.in,"UTF-8"));
   try{
    String line;
    while((line=in.readLine())!=null){
     int i=line.charAt(0)-48;
     String cmd=new String(Base64.getDecoder().decode(line.substring(1)),"UTF-8");
     String result="OK";
     if(cmd.equals("pause"))down.set(true);
     else if(cmd.equals("resume"))down.set(false);
     else if(cmd.startsWith("host ")){
       Room r=rooms[i]=new Room();
       r.secret("1234ABCDEF12");r.publish(cmd.substring(5));r.listen("127.0.0.1");
       r.info="127.0.0.1 1234ABCDEF12";r.state="HOST";
       r.pool.execute(()->{try{while(!r.closed){Socket s=r.server.accept();if(down.get()){s.close();continue;}r.pool.execute(()->r.serve(s));}}catch(IOException e){}});
     }else if(cmd.startsWith("join ")){
       rooms[i]=new Room();rooms[i].join("127.0.0.1",cmd.split(" ")[2]);
     }else if(cmd.equals("stop")){
       rooms[i].close();rooms[i]=null;
     }else{result=rooms[i]==null?"CLOSED":rooms[i].command(cmd);}
     System.out.println(Base64.getEncoder().encodeToString(result.getBytes("UTF-8")));
    }
   }finally{for(Room r:rooms)if(r!=null)r.close();}
 }
}
