const VLMSceneAnalyzer = require('./vlm_analyzer');

async function analyzeImage() {
    const analyzer = new VLMSceneAnalyzer('your-api-key-here');
    const base64Image = await analyzer.encodeImagePath('./image.jpg');
    const analysis = await analyzer.analyzeScene(base64Image);
    console.log(analysis);
}