Pod::Spec.new do |s|
  s.name           = 'GakiBroadcast'
  s.version        = '1.0.0'
  s.summary        = 'Sends the camera and microphone to several streaming servers at once.'
  s.description    = 'Sends the camera and microphone to several streaming servers at once.'
  s.license        = 'MIT'
  s.author         = 'GAKI'
  s.homepage       = 'https://gaki.app'
  s.platforms      = { :ios => '16.4' }
  s.swift_version  = '5.10'
  s.source         = { git: '' }
  s.static_framework = true

  s.dependency 'ExpoModulesCore'
  # 2.0.x is the last line with every piece in one pod; newer lines split the RTMP code out.
  s.dependency 'HaishinKit', '2.0.9'

  s.source_files = "**/*.{h,m,swift}"
  s.pod_target_xcconfig = {
    'DEFINES_MODULE' => 'YES'
  }
end
