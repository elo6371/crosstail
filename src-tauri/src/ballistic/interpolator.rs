use super::pattern::RecoilPattern;

pub struct PatternInterpolator { pattern: RecoilPattern }

impl PatternInterpolator {
    pub fn new(pattern: RecoilPattern) -> Self { Self { pattern } }

    /// Sample (x, y) at time t_ms using Catmull-Rom spline interpolation
    pub fn sample(&self, t_ms: f32) -> (f32, f32) {
        let pts = &self.pattern.pattern;
        if pts.is_empty() { return (0.0, 0.0); }
        if pts.len() == 1 { return (pts[0].x, pts[0].y); }

        let max_t = pts.last().unwrap().t_ms as f32;
        if t_ms <= 0.0 { return (pts[0].x, pts[0].y); }
        if t_ms >= max_t { return (pts.last().unwrap().x, pts.last().unwrap().y); }

        let mut idx = 0;
        for i in 0..pts.len()-1 {
            if t_ms >= pts[i].t_ms as f32 && t_ms <= pts[i+1].t_ms as f32 { idx = i; break; }
        }

        let p0 = if idx > 0 { &pts[idx-1] } else { &pts[idx] };
        let p1 = &pts[idx];
        let p2 = if idx+1 < pts.len() { &pts[idx+1] } else { &pts[idx] };
        let p3 = if idx+2 < pts.len() { &pts[idx+2] } else { &pts[idx+1] };

        let t0 = p1.t_ms as f32; let t1 = p2.t_ms as f32;
        let dt = t1 - t0;
        let t = if dt > 0.0 { (t_ms - t0) / dt } else { 0.0 };
        let tt = t * t; let ttt = tt * t;

        let x = 0.5 * ((2.0*p1.x) + (-p0.x+p2.x)*t + (2.0*p0.x-5.0*p1.x+4.0*p2.x-p3.x)*tt + (-p0.x+3.0*p1.x-3.0*p2.x+p3.x)*ttt);
        let y = 0.5 * ((2.0*p1.y) + (-p0.y+p2.y)*t + (2.0*p0.y-5.0*p1.y+4.0*p2.y-p3.y)*tt + (-p0.y+3.0*p1.y-3.0*p2.y+p3.y)*ttt);
        (x, y)
    }

    pub fn pattern_info(&self) -> &RecoilPattern { &self.pattern }
}
