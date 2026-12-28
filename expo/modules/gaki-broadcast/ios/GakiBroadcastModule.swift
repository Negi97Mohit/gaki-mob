import ExpoModulesCore
import UIKit

struct BroadcastTarget: Record {
  @Field var id: String = ""
  @Field var url: String = ""
  @Field var key: String = ""
}

public final class GakiBroadcastModule: Module {
  public func definition() -> ModuleDefinition {
    Name("GakiBroadcast")

    Events("onStatus")

    OnCreate {
      Task { [weak self] in
        await Broadcaster.shared.setHandler { id, state, detail in
          self?.sendEvent("onStatus", ["id": id, "state": state, "detail": detail])
        }
      }
    }

    AsyncFunction("prepare") { (front: Bool) async throws -> Bool in
      let ready = try await Broadcaster.shared.prepare(front: front)
      await MainActor.run {
        UIApplication.shared.isIdleTimerDisabled = ready
      }
      return ready
    }

    AsyncFunction("start") { (targets: [BroadcastTarget]) async -> Void in
      await Broadcaster.shared.start(targets.map { (id: $0.id, url: $0.url, key: $0.key) })
    }

    AsyncFunction("stop") { () async -> Void in
      await Broadcaster.shared.stop()
    }

    AsyncFunction("release") { () async -> Void in
      await Broadcaster.shared.release()
      await MainActor.run {
        UIApplication.shared.isIdleTimerDisabled = false
      }
    }

    View(GakiPreviewView.self) {}
  }
}
