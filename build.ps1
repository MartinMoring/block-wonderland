$ErrorActionPreference="Stop"
$t=".\android-10"
javac -source 8 -target 8 -classpath android.jar Main.java Room.java
java -cp "$t/lib/d8.jar" com.android.tools.r8.D8 --lib android.jar --min-api 26 @(Get-ChildItem -File Main*.class,Room*.class | ForEach-Object { $_.Name })
& "$t/aapt.exe" package -f -M AndroidManifest.xml -S res -A assets -I android.jar -F raw.apk
& "$t/aapt.exe" add raw.apk classes.dex
& "$t/zipalign.exe" -f 4 raw.apk aligned.apk
if(!(Test-Path debug.jks)){keytool -genkeypair -keystore debug.jks -storepass android -keypass android -alias debug -keyalg RSA -validity 10000 -dname "CN=Acorn Demo"}
java -jar "$t/lib/apksigner.jar" sign --ks debug.jks --ks-pass pass:android --out Acorn.apk aligned.apk
java -jar "$t/lib/apksigner.jar" verify --verbose Acorn.apk


