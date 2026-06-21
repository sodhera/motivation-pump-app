const { withDangerousMod } = require('@expo/config-plugins');
const fs = require('fs');
const path = require('path');

// expo-modules-jsi (SDK 56) uses `weak let`, which is gated behind the Swift
// `WeakLet` upcoming-feature flag (SE-0481). The default Expo Podfile doesn't
// pass it, so the Pods fail to compile. This plugin appends the flag to every
// Pod target's OTHER_SWIFT_FLAGS inside the existing post_install block.
const INJECTION = `
    installer.pods_project.targets.each do |target|
      target.build_configurations.each do |bc|
        flags = bc.build_settings['OTHER_SWIFT_FLAGS'] || '$(inherited)'
        flags = flags.join(' ') if flags.is_a?(Array)
        unless flags.include?('WeakLet')
          bc.build_settings['OTHER_SWIFT_FLAGS'] = flags + ' -enable-upcoming-feature WeakLet'
        end
      end
    end
`;

const ANCHOR = ':ccache_enabled => ccache_enabled?(podfile_properties),\n    )';

module.exports = function withSwiftWeakLet(config) {
  return withDangerousMod(config, [
    'ios',
    (config) => {
      const podfile = path.join(config.modRequest.platformProjectRoot, 'Podfile');
      let contents = fs.readFileSync(podfile, 'utf8');
      if (!contents.includes('WeakLet') && contents.includes(ANCHOR)) {
        contents = contents.replace(ANCHOR, ANCHOR + '\n' + INJECTION);
        fs.writeFileSync(podfile, contents);
      }
      return config;
    },
  ]);
};
