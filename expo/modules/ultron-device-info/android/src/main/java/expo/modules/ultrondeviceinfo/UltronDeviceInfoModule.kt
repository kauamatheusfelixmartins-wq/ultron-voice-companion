package expo.modules.ultrondeviceinfo

import android.app.ActivityManager
import android.content.Context
import android.os.Build
import android.os.StatFs
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class UltronDeviceInfoModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("UltronDeviceInfo")

    AsyncFunction("getHardwareFacts") {
      val context = appContext.reactContext
        ?: throw IllegalStateException("Contexto Android indisponível")

      val activityManager = context.getSystemService(Context.ACTIVITY_SERVICE) as ActivityManager
      val memoryInfo = ActivityManager.MemoryInfo()
      activityManager.getMemoryInfo(memoryInfo)

      val storage = StatFs(context.filesDir.absolutePath)
      val bytesPerMb = 1024L * 1024L

      mapOf(
        "platform" to "android",
        "androidApi" to Build.VERSION.SDK_INT,
        "abi" to Build.SUPPORTED_ABIS.firstOrNull(),
        "totalMemoryMb" to (memoryInfo.totalMem / bytesPerMb),
        "availableMemoryMb" to (memoryInfo.availMem / bytesPerMb),
        "freeStorageMb" to (storage.availableBytes / bytesPerMb),
        "manufacturer" to Build.MANUFACTURER,
        "model" to Build.MODEL
      )
    }
  }
}
