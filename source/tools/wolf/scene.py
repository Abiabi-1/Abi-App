# Puts the posed wolf into a Cycles scene and renders one picture with a clear background.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from wolf import *
from mathutils import Matrix, Vector
class Scene:
    def __init__(s, hairs=110000, res=(256, 256), spp=48, rim=1.0):
        bpy.ops.wm.read_factory_settings(use_empty=True); s.w = w = Wolf(hairs); sc = s.sc = bpy.context.scene; sc.render.engine = 'CYCLES'; c = sc.cycles; c.samples = spp; c.use_denoising = True; c.use_adaptive_sampling = True; c.max_bounces = 6; c.transparent_max_bounces = 6
        sc.render.film_transparent = True; sc.render.resolution_x, sc.render.resolution_y = res; sc.render.use_persistent_data = False; sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'; sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'; sc.cycles_curves.shape = 'RIBBONS'; sc.cycles.pixel_filter_type = 'BLACKMAN_HARRIS'
        W = bpy.data.worlds.new('w'); sc.world = W; W.use_nodes = True; bg = [n for n in W.node_tree.nodes if n.type == 'BACKGROUND'][0]; bg.inputs[0].default_value = (.48, .58, .70, 1); bg.inputs[1].default_value = .24
        s.lights = {}
        for n, e, col, sz in (('key', 2.1, (.80, .92, 1), .25), ('rimL', 3.6 * rim, (.22, 1, .72), .3), ('rimR', 3.4 * rim, (.20, .62, 1), .3)):
            l = bpy.data.lights.new(n, 'SUN'); l.energy = e; l.color = col; l.angle = sz; o = bpy.data.objects.new(n, l); sc.collection.objects.link(o); s.lights[n] = o
        cam = bpy.data.cameras.new('c'); s.cam = bpy.data.objects.new('c', cam); sc.collection.objects.link(s.cam); sc.camera = s.cam
        def mat(n, col=None, rough=.6, attr=None, hair=False, emit=None, coat=0, spec=.5):
            m = bpy.data.materials.new(n); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); o = t.nodes.new('ShaderNodeOutputMaterial'); b = t.nodes.new('ShaderNodeBsdfHairPrincipled' if hair else 'ShaderNodeBsdfPrincipled'); t.links.new(b.outputs[0], o.inputs[0])
            if hair:                             # marks of light: the hair itself shines
                a = t.nodes.new('ShaderNodeAttribute'); a.attribute_name = 'g'; e = t.nodes.new('ShaderNodeEmission'); t.links.new(a.outputs['Color'], e.inputs[0]); e.inputs[1].default_value = 1; ad = t.nodes.new('ShaderNodeAddShader'); t.links.new(b.outputs[0], ad.inputs[0]); t.links.new(e.outputs[0], ad.inputs[1]); t.links.new(ad.outputs[0], o.inputs[0])
            if hair: b.parametrization = 'COLOR'; b.inputs['Roughness'].default_value = .38; b.inputs['Radial Roughness'].default_value = .55; b.inputs['Coat'].default_value = 0
            else: b.inputs['Roughness'].default_value = rough; b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .04; b.inputs['Specular IOR Level'].default_value = spec
            ci = b.inputs['Color' if hair else 'Base Color']
            if attr: a = t.nodes.new('ShaderNodeAttribute'); a.attribute_name = attr; t.links.new(a.outputs['Color'], ci)
            else: ci.default_value = (*col, 1)
            if emit: t.links.new(a.outputs['Color'], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = emit
            return m
        s.mats = {'skin': mat('skin', attr='c', rough=.75, spec=.2), 'ear': mat('ear', attr='c', rough=.8, spec=.1), 'nose': mat('nose', (.010, .011, .014), .42, coat=.12), 'tooth': mat('tooth', (.78, .70, .55), .3), 'tongue': mat('tongue', (.42, .10, .11), .35, coat=.4), 'eye': mat('eye', attr='c', rough=.25, coat=1, emit=2.6), 'claw': mat('claw', (.02, .022, .028), .3), 'ice': mat('ice', attr='c', rough=.12, coat=1, emit=.16), 'hair': mat('hair', attr='c', hair=True)}
        tree = cKDTree(w.root); hc = w.col[:, 2]; s.ob = []
        for k, v, t, wt in w.parts:
            col = None
            if k in ('skin', 'ear'):
                col = hc[tree.query(v)[1]] * .5; h = v - HB; hd = wt[:, IX['head']] + wt[:, IX['jaw']] > .5; e = np.minimum(np.linalg.norm(h - E_, axis=1), np.linalg.norm(h - E_ * V(1, -1, 1), axis=1)); dk = np.maximum(ss(.030, .019, e), hd * ss(.09, .12, h[:, 0]) * ss(-.030, -.036, h[:, 2]) * ss(-.066, -.050, h[:, 2]))[:, None]
                col = col * (1 - dk) + dk * V(.008, .007, .007); inn = hd * ss(.034, .024, np.abs(h[:, 1])) * (np.abs(h[:, 2] + .0455) < .0075) * (h[:, 0] < .235); col = np.where(inn[:, None] > .5, V(.07, .018, .018), col)
            if k == 'ice': q = np.repeat([0., .15, .75, 1.], 6)[:, None]; col = V(.015, .09, .20) * (1 - q) + V(.30, .70, .85) * q
            o = s.add(k, v, t, col); s.ob.append((o, v, wt))
            if k == 'ice': o.data.shade_flat()
        s.ey = [(s.add('eye', c0 + sp, t, np.zeros((len(sp), 3))), c0, sp, y) for c0, sp, t, y in w.eyes]
        n, k = w.H.shape[:2]; h = s.hc = bpy.data.hair_curves.new('hair'); h.add_curves([k] * n); at = h.attributes.new('c', 'FLOAT_COLOR', 'POINT'); s.col0 = np.concatenate([w.col, np.ones((n, k, 1))], 2).astype('f4'); at.data.foreach_set('color', s.col0.ravel()); gl = w.glow[:, None, None] * V(.16, .85, 1.) * 3.2 * ss(.1, .6, np.linspace(0, 1, k))[None, :, None]; ag = h.attributes.new('g', 'FLOAT_COLOR', 'POINT'); ag.data.foreach_set('color', np.concatenate([gl, np.ones((n, k, 1))], 2).astype('f4').ravel()); r = h.attributes.get('radius') or h.attributes.new('radius', 'FLOAT', 'POINT'); r.data.foreach_set('value', w.rad.astype('f4').ravel()); h.materials.append(s.mats['hair']); sc.collection.objects.link(bpy.data.objects.new('hair', h))
    def add(s, k, v, t, col):
        m = bpy.data.meshes.new(k); m.from_pydata(v.tolist(), [], t.tolist()); m.shade_smooth(); m.materials.append(s.mats[k]); o = bpy.data.objects.new(k, m); s.sc.collection.objects.link(o)
        if col is not None: a = m.attributes.new('c', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.concatenate([np.asarray(col), np.ones((len(col), 1))], 1).astype('f4').ravel())
        return o
    # wind: metres of sweep at the hair tip (vector); gaze: (left/right, up/down) of the eyes in radians; lid 0..1 closed; snow 0..1
    def set(s, M, wind=None, gaze=(0, 0), lid=0, snow=0, world=None):
        w = s.w; X = (lambda p: p) if world is None else (lambda p: p @ world[:3, :3].T + world[:3, 3])
        for o, v, wt in s.ob: o.data.vertices.foreach_set('co', X(skin(v, wt, M)).astype('f4').ravel()); o.data.update()
        H = X(skin(w.H, w.HW, M))
        if wind is not None:
            t = np.linspace(0, 1, H.shape[1])[None, :, None]; q = (w.L / .05)[:, None, None]; g = .6 + .8 * noise(w.root * 14 + V(*wind) * 9)[:, None, None]; H = H + V(*wind) * t ** 1.6 * q * g
        s.hc.points.foreach_set('position', H.astype('f4').ravel()); c = s.col0
        if snow:
            up = noise(w.root * 30 + 7) * .5 + noise(w.root * 90) * .3; z = H[:, -1, 2] - H[:, 0, 2]; top = s.top(H); f = np.clip((top * 1.15 + up - 1.35 + snow * .75) * 3.2, 0, 1)[:, None, None] * ss(.25, .7, np.linspace(0, 1, H.shape[1]))[None, :, None]; c = c.copy(); c[..., :3] = c[..., :3] * (1 - f) + V(.86, .92, 1.) * f
        s.hc.attributes['c'].data.foreach_set('color', c.astype('f4').ravel()); s.hc.update_tag()
        Mh = M[IX['head']]
        for o, c0, sp, y in s.ey:
            o.data.vertices.foreach_set('co', X((c0 + sp * (.95 if lid > .8 else 1)) @ Mh[:3, :3].T + Mh[:3, 3]).astype('f4').ravel()); g = nz(eul(np.degrees(gaze[1]), np.degrees(gaze[0]) + 17 * y, 0) @ V(1, 0, 0)); d = nz(sp); a = np.degrees(np.arccos(np.clip(d @ g, -1, 1))); an = np.arctan2(d[:, 2], d[:, 1])
            ir = lerp(np.tile(C('1c8dff'), (len(a), 1)), C('a8f4ff'), ss(34, 20, a)) * (.8 + .35 * noise(np.stack([np.cos(an) * 7, np.sin(an) * 7, a * .05], 1) + 9))[:, None]; col = np.where((a < 14)[:, None], V(.0, .03, .06), np.where((a < 40)[:, None], ir, np.where((a < 47)[:, None], V(.0, .02, .05), V(.01, .04, .07)))); 
            lidc = ss(0, .02, lid - (.5 - .5 * d[:, 2])) if lid > 0 else np.zeros(len(a)); col = lerp(col, V(.012, .010, .010), lidc); o.data.attributes['c'].data.foreach_set('color', np.concatenate([col, np.ones((len(col), 1))], 1).astype('f4').ravel()); o.data.update()
    def top(s, H):                             # how open to the sky a hair is: 1 on the back, 0 below
        P = H[:, 0]; c = np.floor((P[:, :2] - P[:, :2].min(0)) / .025).astype(int); k = c[:, 0] * 4096 + c[:, 1]; u, i = np.unique(k, return_inverse=True); m = np.full(len(u), -9.); np.maximum.at(m, i, P[:, 2]); return ss(.055, .0, m[i] - P[:, 2])
    def look(s, frm, at, scale=None, lens=None, up=(0, 0, 1)):
        f, a = Vector(frm), Vector(at); z = (f - a).normalized(); x = Vector(up).cross(z).normalized(); y = z.cross(x); R = Matrix((x, y, z)).transposed(); s.cam.matrix_world = Matrix.Translation(f) @ R.to_4x4(); c = s.cam.data; c.clip_start = .01
        if scale: c.type = 'ORTHO'; c.ortho_scale = scale
        else: c.type = 'PERSP'; c.lens = lens
        # lights are fixed to the picture: key from the upper left, aurora from behind
        for n, d in (('key', (-.40, .62, .85)), ('rimL', (.80, .45, -.85)), ('rimR', (-.90, .30, -.80))):
            v = (R @ Vector(d)).normalized(); s.lights[n].rotation_mode = 'QUATERNION'; s.lights[n].rotation_quaternion = v.to_track_quat('Z', 'Y')
    def shot(s, path, size=None):              # the light of eyes, marks and ice spreads a little into the air
        s.sc.render.filepath = path; bpy.ops.render.render(write_still=True); from PIL import Image; from scipy.ndimage import gaussian_filter as G
        a = np.asarray(Image.open(path).convert('RGBA')).astype(float) / 255; c = a[..., :3] * a[..., 3:]; h = a.shape[0]; e = np.clip(np.minimum(c[..., 1], c[..., 2]) * 1.25 - c[..., 0] * .75 - .50, 0, 1)[..., None] * c; b = sum(G(e, (h * q, h * q, 0)) * w for q, w in ((.006, .9), (.018, .8), (.045, .6))); c = c + b; al = np.maximum(a[..., 3], np.minimum(b.max(-1) * .85, 1)); im = np.concatenate([np.clip(c / np.maximum(al, 1e-4)[..., None], 0, 1), al[..., None]], -1); im = Image.fromarray((im * 255 + .5).astype('u1'), 'RGBA')
        if size: im = im.resize(size, Image.LANCZOS)
        im.save(path); return im
