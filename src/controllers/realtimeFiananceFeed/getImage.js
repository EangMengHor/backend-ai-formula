import { Readable } from 'node:stream';
import { getRedisData } from '../../db/connections/redis.js';
import { apiError } from '../../services/rest/response/apiError.response.js';
import envVariables from '../../config/envConfig.js';
import { polygonIO } from '../../services/rest/polygon/api.js';
export async function getImage(req, res) {
    try {
        const key = req.params.key
        var cached = await getRedisData(`${key}`);
        if (!cached) {
            const polygon = new polygonIO({
                stockName: key.replace("financial:icon:", ""),
            });
            const brand = await polygon.getIcon();
            if (brand) cached = brand;
            else return res.status(404).json(new apiError(404, 'Icon not found'));
        }

        const upstream = await fetch(`${cached}?apiKey=${envVariables.POLYGON_API_KEY}`);
        console.log(`[getImage] Fetched image for ${key}:`, upstream);
        if (!upstream.ok)
            return res.status(502).json(new apiError(502, `Polygon ${upstream.status}`));

        const buf = Buffer.from(await upstream.arrayBuffer()); // ⬅️ grab bytes
        res.setHeader('Content-Type', upstream.headers.get('content-type') || 'image/png');
        res.setHeader('Cache-Control', 'public,max-age=86400,stale-while-revalidate=86400');
        return res.end(buf);                                   // send image
    } catch (e) {
        console.error('[getImage]', e);
        return res.status(500).json(new apiError(500, 'image fetch failed', [], e.message));
    }
}