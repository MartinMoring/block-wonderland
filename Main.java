package studio.acorn.blocks;
import android.webkit.*;
public class Main extends android.app.Activity {
 private Room room;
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
     public boolean onJsPrompt(WebView v,String url,String msg,String value,JsPromptResult result){
       if(!"acorn.room".equals(msg)||!url.split("#")[0].equals("file:///android_asset/index.html"))return false;
       try{result.confirm(call(value));}catch(Exception e){result.confirm("ERROR");}
       return true;
     }
   });
   w.getSettings().setJavaScriptEnabled(true);
   w.getSettings().setUserAgentString(w.getSettings().getUserAgentString()+" WonderLAN");
   w.getSettings().setDomStorageEnabled(true);
   w.getSettings().setAllowFileAccess(true);
   setContentView(w);
   w.loadUrl("file:///android_asset/index.html");
 }
 protected void onDestroy(){if(room!=null)room.close();super.onDestroy();}
 public void onWindowFocusChanged(boolean f){super.onWindowFocusChanged(f);if(f)getWindow().getDecorView().setSystemUiVisibility(5894);}
}
