$ErrorActionPreference="Stop"
$sdk=if($env:ANDROID_HOME){$env:ANDROID_HOME}else{"$env:LOCALAPPDATA/Android/Sdk"}
$t="$sdk/build-tools/35.0.0"
$jbr="$env:ProgramFiles/Android/Android Studio/jbr/bin/java.exe"
if(!(Test-Path $jbr)){$jbr="java"}
$platform="$sdk/platforms/android-35/android.jar"
if(!(Test-Path $platform)){$platform="android.jar"}
javac -encoding UTF-8 -source 8 -target 8 -classpath $platform Main.java Room.java
if($LASTEXITCODE){throw "Java compilation failed"}
& $jbr -cp "$t/lib/d8.jar" com.android.tools.r8.D8 --lib $platform --min-api 26 @(Get-ChildItem -File Main*.class,Room*.class | ForEach-Object { $_.Name })
if($LASTEXITCODE){throw "Android build failed ($LASTEXITCODE)"}
& "$t/aapt2.exe" compile --dir res -o resources.zip
if($LASTEXITCODE){throw "Android build failed ($LASTEXITCODE)"}
& "$t/aapt2.exe" link --manifest AndroidManifest.xml -A assets -I $platform -o raw.apk resources.zip
if($LASTEXITCODE){throw "Android build failed ($LASTEXITCODE)"}
& "$t/aapt.exe" add raw.apk classes.dex
if($LASTEXITCODE){throw "Android build failed ($LASTEXITCODE)"}
& "$t/zipalign.exe" -f 4 raw.apk aligned.apk
if($LASTEXITCODE){throw "Android build failed ($LASTEXITCODE)"}
if(!(Test-Path debug.jks)){keytool -genkeypair -keystore debug.jks -storepass android -keypass android -alias debug -keyalg RSA -validity 10000 -dname "CN=Acorn Demo"}
& $jbr -jar "$t/lib/apksigner.jar" sign --ks debug.jks --ks-pass pass:android --out Acorn.apk aligned.apk
if($LASTEXITCODE){throw "Android build failed ($LASTEXITCODE)"}
& $jbr -jar "$t/lib/apksigner.jar" verify --verbose Acorn.apk
if($LASTEXITCODE){throw "Android build failed ($LASTEXITCODE)"}
