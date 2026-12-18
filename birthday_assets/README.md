# Birthday web illustration assets — V1

- `reference/`: approved concept images and generated sheet; references only, not UI layers.
- `background/`: paper texture and tiled portrait background.
- `gift/`, `cat/`, `cake/`, `decor/`: individual transparent PNGs.
- `manifest.json`: pixel dimensions and source crop regions.

Implementation: use the approved scenes as the layout target. Place each independent PNG with absolute or relative positioning. Use crossfades or short transforms between box and cat states; the images were generated as distinct states and are not exactly registered. Keep text separate (the tag artwork contains the original handwritten text and should be optional). The small crops are intended for a phone-size prototype; larger rendered assets may need high-resolution regeneration.

Suggested sequence: wrapped box → loose ribbon → open lid → opened box with torn wrapping → lit cake → extinguished cake. For independently animated flames use the plain cake and individual candle numbers/flames/smoke instead of the precomposed cake states.
