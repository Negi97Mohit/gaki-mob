import AVFoundation
import HaishinKit

/// One camera and one microphone, sent to every destination at the same time.
actor Broadcaster {
  static let shared = Broadcaster()

  typealias StatusHandler = @Sendable (_ id: String, _ state: String, _ detail: String) -> Void

  private struct Link {
    let connection: RTMPConnection
    let stream: RTMPStream
  }

  let mixer = MediaMixer()
  private var handler: StatusHandler?
  private var links: [String: Link] = [:]
  private var watchers: [String: Task<Void, Never>] = [:]
  private var live: Set<String> = []

  func setHandler(_ handler: @escaping StatusHandler) {
    self.handler = handler
  }

  /// Starts the camera and microphone. Returns false when this device has no such camera.
  func prepare(front: Bool) async throws -> Bool {
    guard let camera = AVCaptureDevice.default(.builtInWideAngleCamera, for: .video, position: front ? .front : .back) else {
      return false
    }
    let audio = AVAudioSession.sharedInstance()
    try audio.setCategory(.playAndRecord, mode: .videoRecording, options: [.defaultToSpeaker])
    try audio.setActive(true)

    await mixer.setSessionPreset(.hd1280x720)
    await mixer.setFrameRate(30)
    await mixer.setVideoOrientation(.portrait)
    try await mixer.attachVideo(camera, track: 0)
    try await mixer.attachAudio(AVCaptureDevice.default(for: .audio))
    await mixer.startRunning()
    return true
  }

  /// Opens every destination at once and returns when each has either started or failed.
  func start(_ targets: [(id: String, url: String, key: String)]) async {
    await withTaskGroup(of: Void.self) { group in
      for target in targets {
        group.addTask {
          await self.open(id: target.id, url: target.url, key: target.key)
        }
      }
    }
  }

  private func open(id: String, url: String, key: String) async {
    emit(id, "connecting", "")
    let connection = RTMPConnection()
    let stream = RTMPStream(connection: connection)
    await stream.setVideoSettings(VideoCodecSettings(videoSize: CGSize(width: 720, height: 1280), bitRate: 2_500_000))
    let statuses = await connection.status
    links[id] = Link(connection: connection, stream: stream)
    do {
      _ = try await connection.connect(url)
      _ = try await stream.publish(key)
      await mixer.addOutput(stream)
      live.insert(id)
      emit(id, "live", "")
      watchers[id] = Task { [weak self] in
        for await status in statuses {
          if status.level == "error" || status.code == RTMPConnection.Code.connectClosed.rawValue {
            await self?.dropped(id)
            break
          }
        }
      }
    } catch {
      links[id] = nil
      try? await connection.close()
      emit(id, "failed", Self.reason(error))
    }
  }

  private func dropped(_ id: String) async {
    guard live.contains(id), let link = links[id] else {
      return
    }
    live.remove(id)
    links[id] = nil
    watchers[id] = nil
    await mixer.removeOutput(link.stream)
    try? await link.connection.close()
    emit(id, "failed", "dropped")
  }

  /// Ends the stream on every destination.
  func stop() async {
    let current = links
    let wasLive = live
    links.removeAll()
    live.removeAll()
    for watcher in watchers.values {
      watcher.cancel()
    }
    watchers.removeAll()
    for (id, link) in current {
      await mixer.removeOutput(link.stream)
      _ = try? await link.stream.close()
      try? await link.connection.close()
      if wasLive.contains(id) {
        emit(id, "ended", "")
      }
    }
  }

  /// Ends the stream and lets go of the camera and microphone.
  func release() async {
    await stop()
    try? await mixer.attachVideo(nil, track: 0)
    try? await mixer.attachAudio(nil)
    await mixer.stopRunning()
    try? AVAudioSession.sharedInstance().setActive(false, options: .notifyOthersOnDeactivation)
  }

  private func emit(_ id: String, _ state: String, _ detail: String) {
    handler?(id, state, detail)
  }

  /// A short word for why a destination did not start; the app puts it in the person's language.
  private static func reason(_ error: any Error) -> String {
    if let error = error as? RTMPConnection.Error {
      switch error {
      case .unsupportedCommand:
        return "address"
      case .connectionTimedOut, .requestTimedOut:
        return "timeout"
      case .socketErrorOccurred:
        return "unreachable"
      case .requestFailed:
        return "refused"
      case .invalidState:
        return "unknown"
      }
    }
    if let error = error as? RTMPStream.Error {
      switch error {
      case .requestTimedOut:
        return "timeout"
      case .requestFailed:
        return "key"
      case .invalidState:
        return "unknown"
      }
    }
    return "unreachable"
  }
}
