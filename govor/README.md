# Speech recognition files

- `m00.bin` … `m15.bin`: one ONNX file split into 8 MB parts. SHA-256 of the joined file: `d389e9126f34089ee4687cdd5dd7440caf8a9d92ba22ea6145c815956bcac5a0`.
  - Original model: [nvidia/stt_hr_fastconformer_hybrid_large_pc](https://huggingface.co/nvidia/stt_hr_fastconformer_hybrid_large_pc) by NVIDIA, licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
  - ONNX int8 export: [OpenVoiceOS-Model-Exports/stt_hr_fastconformer_hybrid_large_pc_onnx](https://huggingface.co/OpenVoiceOS-Model-Exports/stt_hr_fastconformer_hybrid_large_pc_onnx), CC BY 4.0.
  - Changes made here: the int8 weights of the `ConvInteger` nodes were converted to uint8 (same results) so the model runs in ONNX Runtime Web, and the file was split.
- `vocab.json`: the model vocabulary, converted from `vocab.txt`.
- `ort.wasm.min.js`, `ort-wasm-simd.wasm`: [onnxruntime-web 1.18.0](https://github.com/microsoft/onnxruntime), MIT License, (c) Microsoft Corporation.
