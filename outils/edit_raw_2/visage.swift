// Détecte le visage principal sur une ou plusieurs images (macOS Vision).
// Sortie JSON par image : centre x du visage, ligne des yeux, largeur du visage (en pixels, origine en haut à gauche).
import Foundation
import Vision
import AppKit

var out: [[String: Any]] = []
for path in CommandLine.arguments.dropFirst() {
    guard let img = NSImage(contentsOfFile: path),
          let cg = img.cgImage(forProposedRect: nil, context: nil, hints: nil) else {
        out.append(["image": path, "ok": false]); continue
    }
    let W = Double(cg.width), H = Double(cg.height)
    let req = VNDetectFaceLandmarksRequest()
    try? VNImageRequestHandler(cgImage: cg, options: [:]).perform([req])
    let faces = (req.results ?? []).sorted { $0.boundingBox.width > $1.boundingBox.width }
    guard let f = faces.first else { out.append(["image": path, "ok": false]); continue }
    let bb = f.boundingBox
    var eyeY = 1.0 - (bb.origin.y + bb.height * 0.62)
    if let lm = f.landmarks, let l = lm.leftPupil ?? lm.leftEye, let r = lm.rightPupil ?? lm.rightEye {
        let pts = l.normalizedPoints + r.normalizedPoints
        let my = pts.map { Double($0.y) }.reduce(0, +) / Double(pts.count)
        eyeY = 1.0 - (bb.origin.y + my * bb.height)
    }
    out.append(["image": path, "ok": true,
                "cx": (bb.origin.x + bb.width / 2) * W,
                "eye_y": eyeY * H,
                "largeur": bb.width * W, "W": W, "H": H])
}
let data = try! JSONSerialization.data(withJSONObject: out, options: [.prettyPrinted])
print(String(data: data, encoding: .utf8)!)
