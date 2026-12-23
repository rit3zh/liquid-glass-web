// Writes SF Symbols as SVG files, one per symbol, read from the symbols macOS itself draws. Names
// that aren't public are looked up in the system's private set (`music`, `findmy`, `apple.journal`).
//
//   bun run symbols                                      # the ones listed in package.json
//   swift scripts/sf-symbols-to-svg.swift [--layers] <dir> <name>[:weight] …
//
// `--layers` keeps the glyph's layers apart, for icons whose parts move: one path each, bottom to
// top, with invisible erasers marked `data-eraser` instead of cut out. A `.slash` symbol is then
// measured without its slash, so it lines up with the plain symbol.
//
// The weight is regular unless given; any other is part of the file's name (`play.fill.bold.svg`).
//
// An SVG is sized in em, so `font-size` sets the symbol's point size, as `.font(.system(size:))`
// does, and it is filled with the text colour. Fill rule: nonzero.
//
// The outline written is the one you see: the glyph's monochrome layers painted bottom to top,
// each invisible eraser layer cutting away what is under it. The glyph's own `CGPath` unions every
// layer, erasers included, so filling it would paint those cut-outs solid.

import AppKit
import ObjectiveC

typealias PathGetter = @convention(c) (AnyObject, Selector) -> Unmanaged<CGPath>?

/** The point size symbols are read at: the unit of the SVG's coordinates is 1/100 em. */
let pointSize: CGFloat = 100

let weights: [String: NSFont.Weight] = [
  "ultralight": .ultraLight, "thin": .thin, "light": .light, "regular": .regular,
  "medium": .medium, "semibold": .semibold, "bold": .bold, "heavy": .heavy, "black": .black,
]

func fail(_ message: String) -> Never {
  FileHandle.standardError.write("\(message)\n".data(using: .utf8)!)
  exit(1)
}

func cgPath(_ object: AnyObject, _ selector: String) -> CGPath? {
  let selector = NSSelectorFromString(selector)
  guard let method = class_getInstanceMethod(type(of: object), selector) else { return nil }
  return unsafeBitCast(method_getImplementation(method), to: PathGetter.self)(object, selector)?
    .takeUnretainedValue()
}

/** A layer's leaves (the layers that have shapes), bottom to top. */
func leaves(_ layer: NSObject) -> [NSObject] {
  guard let sublayers = layer.value(forKey: "sublayers") as? [NSObject], !sublayers.isEmpty else {
    return [layer]
  }
  return sublayers.flatMap(leaves)
}

func isEraser(_ layer: NSObject) -> Bool { (layer.value(forKey: "isEraserLayer") as? Bool) ?? false }
func opacity(_ layer: NSObject) -> CGFloat { (layer.value(forKey: "opacity") as? CGFloat) ?? 1 }

/** The glyph as drawn. One without invisible erasers is its own `CGPath`, untouched. */
func visiblePath(_ glyph: NSObject, whole: CGPath) -> CGPath {
  let layers = (glyph.value(forKey: "monochromeLayers") as? [NSObject] ?? []).flatMap(leaves)
  guard layers.contains(where: { isEraser($0) && opacity($0) == 0 }) else { return whole }
  var result = CGPath(rect: .null, transform: nil)
  for layer in layers {
    guard var shape = cgPath(layer, "shape"), !shape.isEmpty else { continue }
    let stroke = (layer.value(forKey: "strokeWidth") as? CGFloat) ?? 0
    if stroke > 0 {
      let cap = CGLineCap(rawValue: Int32((layer.value(forKey: "lineCap") as? Int) ?? 0)) ?? .butt
      let join = CGLineJoin(rawValue: Int32((layer.value(forKey: "lineJoin") as? Int) ?? 0)) ?? .miter
      shape = shape.copy(strokingWithWidth: stroke, lineCap: cap, lineJoin: join, miterLimit: 10)
    }
    if opacity(layer) > 0 {
      result = result.union(shape, using: .winding)
    } else if isEraser(layer) {
      result = result.subtracting(shape, using: .winding)
    }
  }
  return result.isEmpty ? whole : result
}

func number(_ value: CGFloat, places: Int = 2) -> String {
  var s = String(format: "%.\(places)f", value)
  while s.contains(".") && (s.hasSuffix("0") || s.hasSuffix(".")) { s.removeLast() }
  return s == "-0" ? "0" : s
}

func pathData(_ path: CGPath) -> String {
  var d = ""
  func pt(_ p: CGPoint) -> String { "\(number(p.x)) \(number(p.y))" }
  path.applyWithBlock { element in
    let p = element.pointee.points
    switch element.pointee.type {
    case .moveToPoint: d += "M\(pt(p[0]))"
    case .addLineToPoint: d += "L\(pt(p[0]))"
    case .addQuadCurveToPoint: d += "Q\(pt(p[0])) \(pt(p[1]))"
    case .addCurveToPoint: d += "C\(pt(p[0])) \(pt(p[1])) \(pt(p[2]))"
    case .closeSubpath: d += "Z"
    @unknown default: break
    }
  }
  return d
}

/** The symbol by its public name, or else from the private set (CoreGlyphsPrivate). */
func symbolImage(_ name: String) -> NSImage? {
  if let image = NSImage(systemSymbolName: name, accessibilityDescription: nil) { return image }
  let selector = NSSelectorFromString("imageWithPrivateSystemSymbolName:")
  guard NSImage.responds(to: selector) else { return nil }
  return NSImage.perform(selector, with: name)?.takeUnretainedValue() as? NSImage
}

func svg(_ name: String, _ weight: NSFont.Weight) -> String {
  guard
    let image = symbolImage(name)?
      .withSymbolConfiguration(.init(pointSize: pointSize, weight: weight)),
    let glyph = image.representations.first?.value(forKey: "vectorGlyph") as? NSObject,
    let whole = cgPath(glyph, "CGPath")
  else { fail("unknown symbol \(name)") }
  // The outline is in the glyph's pixels. The image around it is padded, so it is no measure of
  // the symbol: the SVG is the outline's own box, at the size it is drawn.
  let box = whole.boundingBoxOfPath
  let scale = 1 / ((glyph.value(forKey: "scale") as? CGFloat) ?? 1)
  var toPoints = CGAffineTransform(scaleX: scale, y: scale).translatedBy(x: -box.minX, y: -box.minY)
  let path = visiblePath(glyph, whole: whole).copy(using: &toPoints)!
  let (width, height) = (box.width * scale, box.height * scale)
  func em(_ v: CGFloat) -> String { number(v / pointSize, places: 4) + "em" }
  return """
    <svg xmlns="http://www.w3.org/2000/svg" width="\(em(width))" height="\(em(height))" \
    viewBox="0 0 \(number(width)) \(number(height))" fill="currentColor">\
    <path d="\(pathData(path))"/></svg>

    """
}

func layeredSvg(_ name: String, _ weight: NSFont.Weight) -> String {
  guard
    let image = symbolImage(name)?
      .withSymbolConfiguration(.init(pointSize: pointSize, weight: weight)),
    let glyph = image.representations.first?.value(forKey: "vectorGlyph") as? NSObject
  else { fail("unknown symbol \(name)") }
  let layers = (glyph.value(forKey: "monochromeLayers") as? [NSObject] ?? []).flatMap(leaves)
    .compactMap { layer in cgPath(layer, "shape").map { (shape: $0, eraser: isEraser(layer)) } }
    .filter { !$0.shape.isEmpty }
  let drawn = layers.filter { !$0.eraser }.map(\.shape)
  let measured = name.hasSuffix(".slash") ? drawn.dropLast() : drawn[...]
  let box = measured.reduce(CGRect.null) { $0.union($1.boundingBoxOfPath) }
  let scale = 1 / ((glyph.value(forKey: "scale") as? CGFloat) ?? 1)
  var toPoints = CGAffineTransform(scaleX: scale, y: scale).translatedBy(x: -box.minX, y: -box.minY)
  let paths = layers.map { layer in
    "<path\(layer.eraser ? " data-eraser=\"\"" : "") d=\"\(pathData(layer.shape.copy(using: &toPoints)!))\"/>"
  }
  let (width, height) = (box.width * scale, box.height * scale)
  func em(_ v: CGFloat) -> String { number(v / pointSize, places: 4) + "em" }
  return """
    <svg xmlns="http://www.w3.org/2000/svg" width="\(em(width))" height="\(em(height))" \
    viewBox="0 0 \(number(width)) \(number(height))" fill="currentColor">\
    \(paths.joined())</svg>

    """
}

var args = Array(CommandLine.arguments.dropFirst())
let layered = args.first == "--layers"
if layered { args.removeFirst() }
guard args.count > 1 else { fail("usage: sf-symbols-to-svg.swift [--layers] <dir> <name>[:weight] …") }
let directory = URL(fileURLWithPath: args[0], isDirectory: true)
try FileManager.default.createDirectory(at: directory, withIntermediateDirectories: true)
for spec in args.dropFirst() {
  let parts = spec.split(separator: ":").map(String.init)
  let (name, weightName) = (parts[0], parts.count > 1 ? parts[1] : "regular")
  guard let weight = weights[weightName] else { fail("unknown weight \(weightName)") }
  let file = weightName == "regular" ? "\(name).svg" : "\(name).\(weightName).svg"
  try (layered ? layeredSvg : svg)(name, weight)
    .write(to: directory.appendingPathComponent(file), atomically: true, encoding: .utf8)
  print(file)
}
