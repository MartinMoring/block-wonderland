package studio.acorn.blocks;
import android.webkit.*;
import android.content.*;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import java.io.*;
public class Main extends android.app.Activity {
 private android.speech.tts.TextToSpeech voice;
 private String words;
 private void narrate(String text){
   words=text;
   if(voice!=null){voice.stop();if(!words.isEmpty())voice.speak(words,1,null,"read");return;}
   if(text.isEmpty())return;
   voice=new android.speech.tts.TextToSpeech(this,status->runOnUiThread(()->{
     if(voice==null)return;
     if(status==0&&voice.setLanguage(java.util.Locale.SIMPLIFIED_CHINESE)>=0){
       voice.setSpeechRate(.86f);narrate(words);
     }else{voice.shutdown();voice=null;android.widget.Toast.makeText(this,"请安装中文语音包",0).show();}
   }));
 }
 private String exportData;
 private Room room;
 private ValueCallback<Uri[]> pending;
 private Uri shot;
 public static class Photo extends ContentProvider {
   public boolean onCreate(){return true;}
   public String getType(Uri u){return "image/jpeg";}
   public android.database.Cursor query(Uri u,String[] cols,String where,String[] args,String order){
     if(cols==null)cols=new String[]{"_display_name","_size"};
     android.database.MatrixCursor cursor=new android.database.MatrixCursor(cols);
     Object[] row=new Object[cols.length];
     for(int i=0;i<cols.length;i++){
       if("_display_name".equals(cols[i]))row[i]="drawing.jpg";
       if("_size".equals(cols[i]))row[i]=new File(getContext().getCacheDir(),"drawing.jpg").length();
     }
     cursor.addRow(row);return cursor;
   }
   public int update(Uri u,ContentValues v,String w,String[] a){return 0;}
   public int delete(Uri u,String w,String[] a){return 0;}
   public Uri insert(Uri u,ContentValues v){return null;}
   public ParcelFileDescriptor openFile(Uri u,String mode)throws FileNotFoundException{
     if(!"/drawing.jpg".equals(u.getPath()))throw new FileNotFoundException();
     return ParcelFileDescriptor.open(new File(getContext().getCacheDir(),"drawing.jpg"),ParcelFileDescriptor.parseMode(mode));
   }
 }
 private void finishPhoto(){
   if(shot!=null)revokeUriPermission(shot,3);
   shot=null;
   new File(getCacheDir(),"drawing.jpg").delete();
 }
 protected void onActivityResult(int req,int result,Intent data){
   super.onActivityResult(req,result,data);
   if(req==51){
     final String text=exportData;exportData=null;
     if(result==RESULT_OK&&data!=null&&data.getData()!=null&&text!=null){
       final Uri dest=data.getData();
       new Thread(()->{
         boolean ok=false;
         try(OutputStream out=getContentResolver().openOutputStream(dest,"wt")){
           out.write(text.getBytes(java.nio.charset.StandardCharsets.UTF_8));out.flush();ok=true;
         }catch(Exception e){ok=false;}
         final String note=ok?"已导出世界存档":"导出失败";
         runOnUiThread(()->android.widget.Toast.makeText(Main.this,note,0).show());
       }).start();
     }
     return;
   }
   if(req!=22||pending==null)return;
   Uri uri=result==RESULT_OK?(shot!=null?shot:data==null?null:data.getData()):null;
   if(shot!=null)revokeUriPermission(shot,3);
   pending.onReceiveValue(uri!=null&&"content".equals(uri.getScheme())?new Uri[]{uri}:null);
   pending=null;
 }

 private String call(String request){
   if(request.equals("stop")){if(room!=null)room.close();room=null;return "OK";}
   if(request.startsWith("host ")||request.startsWith("join ")){
     if(room!=null)room.close();
     room=new Room();
     if(request.startsWith("host "))room.host(request.substring(5));
     else {String[] a=request.split(" ");room.join(a[1],a[2]);}
     return "WAIT";
   }
   return room==null?"CLOSED":room.command(request);
 }
 public void onCreate(android.os.Bundle b){
   super.onCreate(b);
   WebView w=new WebView(this);
   w.setWebViewClient(new WebViewClient(){
     public boolean shouldOverrideUrlLoading(WebView v,String url){return !url.startsWith("file:///android_asset/index.html");}
   });
   w.setWebChromeClient(new WebChromeClient(){
     public boolean onShowFileChooser(WebView view,ValueCallback<Uri[]> cb,FileChooserParams params){
       if(pending!=null)pending.onReceiveValue(null);
       pending=cb;finishPhoto();
       Intent take;
       if(params.isCaptureEnabled()){
         shot=Uri.parse("content://studio.acorn.blocks.photo/drawing.jpg");
         take=new Intent(android.provider.MediaStore.ACTION_IMAGE_CAPTURE);
         take.putExtra(android.provider.MediaStore.EXTRA_OUTPUT,shot);
         take.setClipData(ClipData.newRawUri("drawing",shot));take.addFlags(3);
       }else take=new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType(java.util.Arrays.asList(params.getAcceptTypes()).contains("application/json")?"application/json":"image/*");
       try{startActivityForResult(take,22);}
       catch(RuntimeException ex){pending=null;cb.onReceiveValue(null);finishPhoto();
         android.widget.Toast.makeText(Main.this,"无法打开，请尝试从相册选择",0).show();}
       return true;
     }
     public boolean onJsPrompt(WebView v,String url,String msg,String value,JsPromptResult result){
       if("acorn.export".equals(msg)&&url.split("#")[0].equals("file:///android_asset/index.html")){
         try{
           exportData=value;
           startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("application/json").putExtra(Intent.EXTRA_TITLE,"Acorn-worlds.json"),51);
           result.confirm("OK");
         }catch(Exception e){exportData=null;result.confirm("ERROR");}
         return true;
       }
       if("acorn.read".equals(msg)){narrate(value);result.confirm("");return true;}
       if("acorn.photo.done".equals(msg)){finishPhoto();result.confirm("");return true;}
       if(!"acorn.room".equals(msg)||!url.split("#")[0].equals("file:///android_asset/index.html"))return false;
       try{result.confirm(call(value));}catch(Exception e){result.confirm("ERROR");}
       return true;
     }
   });
   w.getSettings().setJavaScriptEnabled(true);
   w.getSettings().setUserAgentString(w.getSettings().getUserAgentString()+" WonderLAN");
   w.getSettings().setDomStorageEnabled(true);
   w.getSettings().setAllowFileAccess(true);
   w.getSettings().setAllowContentAccess(true);
   setContentView(w);
   w.loadUrl("file:///android_asset/index.html");
 }
 protected void onDestroy(){if(voice!=null){voice.shutdown();voice=null;}finishPhoto();if(room!=null)room.close();super.onDestroy();}
 public void onWindowFocusChanged(boolean f){super.onWindowFocusChanged(f);if(f)getWindow().getDecorView().setSystemUiVisibility(5894);}
}
