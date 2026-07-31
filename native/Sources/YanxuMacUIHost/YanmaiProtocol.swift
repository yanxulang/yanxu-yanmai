import Foundation

/// Stable wire identities shared by Yanmai 1.0 and earlier yanxu-macos-ui clients.
/// Product branding can evolve without coupling it to the persisted JSON contract.
enum YanmaiProtocol {
    static let nativeModule = "yanxu-yanmai"
    static let currentApplicationSchema = "dev.yanxu.mac-ui.v2"
    static let legacyApplicationSchema = "dev.yanxu.mac-ui.v1"
    static let statePatchSchema = "dev.yanxu.mac-ui.state.v1"

    static func supports(applicationSchema schema: String) -> Bool {
        schema == currentApplicationSchema || schema == legacyApplicationSchema
    }
}
