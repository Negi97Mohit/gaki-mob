import AVFoundation
import ExpoModulesCore
import HaishinKit

/// Shows the picture that is being sent, as the destinations receive it.
final class GakiPreviewView: ExpoView {
  private let preview = MTHKView(frame: .zero)

  required init(appContext: AppContext? = nil) {
    super.init(appContext: appContext)
    clipsToBounds = true
    preview.videoGravity = .resizeAspectFill
    addSubview(preview)
    let output = preview
    Task {
      await Broadcaster.shared.mixer.addOutput(output)
    }
  }

  override func layoutSubviews() {
    super.layoutSubviews()
    preview.frame = bounds
  }

  deinit {
    let output = preview
    Task {
      await Broadcaster.shared.mixer.removeOutput(output)
    }
  }
}
