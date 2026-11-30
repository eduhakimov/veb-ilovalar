/*!
 * "Dasturlash asoslari" kursi — brauzerdagi Python (Pyodide) vidjetlari.
 * (c) Hakimov Bahtiyorjon Muzaffar o'g'li, 2026. Barcha huquqlar himoyalangan.
 *
 * Vidjetlar:
 *   <div class="w-py" data-title=".." [data-desc=".."] [data-stdin="5\n3"] [data-trace] [data-rows="10"]>
 *     <script type="text/plain" class="kod">print("Salom")</script>
 *     [<script type="application/json" class="testlar">[{"in":"2\n3","out":"5","nom":"2+3"}]</script>]
 *     [<script type="text/plain" class="yechim">...</script>]
 *   </div>
 *   data-tez — kuzatuvsiz tezkor rejim (katta tezlik namoyishlari; cheksiz sikl ushlanmaydi)
 *   <div class="w-trace" data-title=".."><script type="text/plain" class="kod">...</script></div>
 */
(function () {
  "use strict";
  var PYODIDE_URL = "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/";
  var LIMIT = 3000000;          // bitta ishga tushirishdagi maksimal qator bajarilishi (cheksiz siklni ushlash uchun)
  var TRACE_LIMIT = 400;        // qadamma-qadam rejimidagi maksimal qadam soni

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) { e.className = cls; } if (html != null) { e.innerHTML = html; } return e; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function dedent(s) {
    s = s.replace(/^\s*\n/, "").replace(/\s+$/, "");
    var lines = s.split("\n"), min = Infinity;
    lines.forEach(function (l) { if (l.trim()) { min = Math.min(min, l.match(/^ */)[0].length); } });
    if (!isFinite(min)) { min = 0; }
    return lines.map(function (l) { return l.slice(min); }).join("\n");
  }
  function toast(m) { if (window.KG && window.KG.toast) { window.KG.toast(m); } }

  /* ================= Python ichidagi yordamchi modullar ================= */
  var PY_RUNTIME = String.raw`
import sys, builtins, traceback, js
from pyodide.ffi import create_proxy, to_js

class _Chiqish:
    def __init__(self, tur): self.tur = tur
    def write(self, s):
        if s: js.globalThis.daPyOut(s, self.tur)
        return len(s)
    def flush(self): pass
    def isatty(self): return False

sys.stdout = _Chiqish("out")
sys.stderr = _Chiqish("err")

def _input(prompt=""):
    prompt = str(prompt)
    if prompt: sys.stdout.write(prompt)
    v = js.globalThis.daPyIn(prompt)
    if v is None:
        if prompt: sys.stdout.write("\n")  # faqat so'rov qatorini yopadi; haqiqiy Python EOF'da hech narsa chiqarmaydi
        raise EOFError("Kiritiladigan qiymat qolmadi")
    v = str(v)
    js.globalThis.daPyOut(v + "\n", "in")
    return v
builtins.input = _input
import warnings as _w
_w.filterwarnings("ignore", category=DeprecationWarning)  # masalan, birinchi import pandas paytidagi pyarrow ogohlantirishi test natijasiga tushmasin
_w.filterwarnings("ignore", category=FutureWarning)

class CheksizSikl(Exception):
    pass

_hisob = [0]
_qadamlar = []
_rejim = ["oddiy"]
_LIMIT = [3000000]
_TLIM = [400]

def _qiymat(v):
    try:
        if callable(v) and not isinstance(v, type):
            return "funksiya " + getattr(v, "__name__", "")
        if type(v).__name__ == "module":
            return "modul " + v.__name__
        r = repr(v)
    except Exception:
        r = "?"
    if len(r) > 80: r = r[:77] + "..."
    return r

def _surat(frame):
    d = []
    for k, v in list(frame.f_locals.items()):
        if k.startswith("__") or k in ("_input",): continue
        if type(v).__name__ == "module": continue
        d.append([k, _qiymat(v), type(v).__name__])
    return d

def _iz(frame, event, arg):
    if frame.f_code.co_filename != "<dastur>":
        return None
    if event == "line":
        _hisob[0] += 1
        if _hisob[0] > _LIMIT[0]:
            raise CheksizSikl("Dastur juda uzoq ishladi (ehtimol, cheksiz sikl)")
        if _rejim[0] == "iz":
            if len(_qadamlar) >= _TLIM[0]:
                raise CheksizSikl("Qadamlar soni " + str(_TLIM[0]) + " dan oshdi")
            stek = []
            f = frame
            while f is not None:
                if f.f_code.co_filename == "<dastur>":
                    stek.append(f.f_code.co_name)
                f = f.f_back
            stek.reverse()
            lv = _surat(frame)
            gv = _surat(frame.f_globals and _Global(frame.f_globals)) if frame.f_code.co_name != "<module>" else []
            _qadamlar.append([frame.f_lineno, lv, gv, " → ".join(n if n != "<module>" else "asosiy" for n in stek), int(js.globalThis.daPyOutLen())])
    return _iz

class _Global:
    def __init__(self, g): self.f_locals = g

def _xato_matni(e):
    tb = traceback.extract_tb(e.__traceback__)
    qator = None
    for fr in tb:
        if fr.filename == "<dastur>":
            qator = fr.lineno
    if isinstance(e, SyntaxError) and getattr(e, "filename", None) == "<dastur>":
        qator = e.lineno
    return [type(e).__name__, str(e), qator or 0]

def _ishga_tushir(kod, rejim):
    _hisob[0] = 0
    del _qadamlar[:]
    _rejim[0] = rejim
    ns = {"__name__": "__main__"}
    for m in ("turtle", "tkinter", "tkinter.messagebox", "tkinter.ttk"):
        sys.modules.pop(m, None)
    natija = None
    try:
        kodob = compile(kod, "<dastur>", "exec")
        if rejim != "tez": sys.settrace(_iz)
        try:
            exec(kodob, ns)
        finally:
            sys.settrace(None)
    except SystemExit:
        pass
    except BaseException as e:
        natija = _xato_matni(e)
    if rejim == "iz" and natija is None:
        _qadamlar.append([0, _surat(_Global(ns)), [], "asosiy", int(js.globalThis.daPyOutLen())])
    try:
        _t = sys.modules.get("turtle")
        if _t is not None and hasattr(_t, "_eksport"): js.globalThis.daPyTurtle(to_js(_t._eksport(), dict_converter=js.Object.fromEntries))
    except Exception:
        pass
    return to_js([natija, _qadamlar if rejim == "iz" else []])
`;

  var PY_TURTLE = String.raw`
import math, js
_buyruqlar = []
_holat = {"bg": "white", "title": "Python Turtle", "colormode": 1.0}
_RANGLAR = {}

def _rang(*a):
    if len(a) == 1: a = a[0]
    if isinstance(a, (tuple, list)) and len(a) == 3:
        k = 255.0 if _holat["colormode"] == 255 else 1.0
        r, g, b = [max(0, min(255, int(round(float(x) / k * 255)))) for x in a]
        return "rgb(%d,%d,%d)" % (r, g, b)
    return str(a)

class Turtle:
    def __init__(self, shape="classic", visible=True):
        self._x = 0.0; self._y = 0.0; self._h = 0.0
        self._pen = True; self._pc = "black"; self._fc = "black"; self._w = 1
        self._fill = None; self._vis = visible; self._shape = shape; self._speed = 3
        self._id = len(_holat.setdefault("tlar", []))
        _holat["tlar"].append(self)
        self._b("new", shape)
    def _b(self, *a): _buyruqlar.append([self._id] + list(a))
    def _ga(self, x, y):
        x = float(x); y = float(y)
        if self._pen: self._b("line", self._x, self._y, x, y, self._pc, self._w)
        else: self._b("move", x, y)
        if self._fill is not None: self._fill.append([x, y])
        self._x, self._y = x, y
        self._b("pos", x, y, self._h)
    def forward(self, d):
        r = math.radians(self._h)
        self._ga(self._x + d * math.cos(r), self._y + d * math.sin(r))
    fd = forward
    def backward(self, d): self.forward(-d)
    bk = back = backward
    def right(self, a): self._h = (self._h - a) % 360; self._b("pos", self._x, self._y, self._h)
    rt = right
    def left(self, a): self._h = (self._h + a) % 360; self._b("pos", self._x, self._y, self._h)
    lt = left
    def goto(self, x, y=None):
        if y is None: x, y = x
        self._ga(x, y)
    setpos = setposition = goto
    def setx(self, x): self._ga(x, self._y)
    def sety(self, y): self._ga(self._x, y)
    def setheading(self, a): self._h = float(a) % 360; self._b("pos", self._x, self._y, self._h)
    seth = setheading
    def home(self): self.goto(0, 0); self.setheading(0)
    def heading(self): return self._h
    def position(self): return (round(self._x, 2), round(self._y, 2))
    pos = position
    def xcor(self): return self._x
    def ycor(self): return self._y
    def distance(self, x, y=None):
        if y is None: x, y = x
        return math.hypot(x - self._x, y - self._y)
    def towards(self, x, y=None):
        if y is None: x, y = x
        return math.degrees(math.atan2(y - self._y, x - self._x)) % 360
    def circle(self, radius, extent=360, steps=None):
        if steps is None: steps = max(12, int(abs(extent) / 6))
        w = 2.0 * abs(radius) * math.sin(math.radians(abs(extent) / steps / 2.0))
        burilish = extent / float(steps)
        if radius < 0: burilish = -burilish
        self.left(burilish / 2.0)
        for _ in range(steps):
            self.forward(w)
            self.left(burilish)
        self.left(-burilish / 2.0)
    def dot(self, size=None, *color):
        c = _rang(*color) if color else self._pc
        self._b("dot", self._x, self._y, size or max(self._w + 4, self._w * 2), c)
    def stamp(self): self._b("dot", self._x, self._y, 8, self._fc)
    def write(self, arg, move=False, align="left", font=("Arial", 12, "normal")):
        self._b("text", self._x, self._y, str(arg), self._pc, align, list(font))
    def penup(self): self._pen = False
    pu = up = penup
    def pendown(self): self._pen = True
    pd = down = pendown
    def isdown(self): return self._pen
    def pensize(self, w=None):
        if w is None: return self._w
        self._w = w
    width = pensize
    def pencolor(self, *c):
        if not c: return self._pc
        self._pc = _rang(*c)
    def fillcolor(self, *c):
        if not c: return self._fc
        self._fc = _rang(*c)
    def color(self, *c):
        if not c: return (self._pc, self._fc)
        if len(c) == 2: self._pc = _rang(c[0]); self._fc = _rang(c[1])
        else: self._pc = self._fc = _rang(*c)
    def begin_fill(self): self._fill = [[self._x, self._y]]
    def end_fill(self):
        if self._fill: self._b("fill", self._fill, self._fc)
        self._fill = None
    def filling(self): return self._fill is not None
    def speed(self, s=None):
        if s is None: return self._speed
        self._speed = s
        self._b("speed", s)
    def hideturtle(self): self._vis = False; self._b("vis", False)
    ht = hideturtle
    def showturtle(self): self._vis = True; self._b("vis", True)
    st = showturtle
    def isvisible(self): return self._vis
    def shape(self, n=None):
        if n is None: return self._shape
        self._shape = n; self._b("shape", n)
    def shapesize(self, *a, **k): pass
    turtlesize = shapesize
    def clear(self): self._b("clear")
    def reset(self): self.clear(); self.penup(); self.home(); self.pendown()
    def getscreen(self): return _ekran

Pen = RawTurtle = Turtle

class _Screen:
    def bgcolor(self, *c):
        if not c: return _holat["bg"]
        _holat["bg"] = _rang(*c); _buyruqlar.append([-1, "bg", _holat["bg"]])
    def title(self, t): _holat["title"] = str(t)
    def setup(self, *a, **k): pass
    def screensize(self, *a, **k): pass
    def colormode(self, c=None):
        if c is None: return _holat["colormode"]
        _holat["colormode"] = c
    def tracer(self, *a, **k): pass
    def update(self): pass
    def delay(self, *a): pass
    def exitonclick(self): pass
    def mainloop(self): pass
    done = mainloop
    def bye(self): pass
    def listen(self): pass
    def onkey(self, *a): pass
    def onclick(self, *a): pass
    def window_width(self): return 480
    def window_height(self): return 360
_ekran = _Screen()
def Screen(): return _ekran

_asosiy = [None]
def _t():
    if _asosiy[0] is None: _asosiy[0] = Turtle()
    return _asosiy[0]

def _umumiy(nom):
    def f(*a, **k): return getattr(_t(), nom)(*a, **k)
    f.__name__ = nom
    return f
for _n in ["forward","fd","backward","bk","back","right","rt","left","lt","goto","setpos","setposition","setx","sety","setheading","seth","home","heading","position","pos","xcor","ycor","distance","towards","circle","dot","stamp","write","penup","pu","up","pendown","pd","down","isdown","pensize","width","pencolor","fillcolor","color","begin_fill","end_fill","filling","speed","hideturtle","ht","showturtle","st","isvisible","shape","shapesize","turtlesize","clear","reset"]:
    globals()[_n] = _umumiy(_n)
for _n in ["bgcolor","title","setup","screensize","colormode","tracer","update","delay","exitonclick","mainloop","done","bye","listen","onkey","onclick","window_width","window_height"]:
    globals()[_n] = getattr(_ekran, _n)

def _eksport():
    return {"b": _buyruqlar, "bg": _holat["bg"], "title": _holat["title"]}
`;

  var PY_TK = String.raw`
import js
from pyodide.ffi import create_proxy

END = "end"; INSERT = "insert"; LEFT = "left"; RIGHT = "right"; TOP = "top"; BOTTOM = "bottom"
X = "x"; Y = "y"; BOTH = "both"; N = "n"; S = "s"; E = "e"; W = "w"; NW = "nw"; NE = "ne"; SW = "sw"; SE = "se"; CENTER = "center"
HORIZONTAL = "horizontal"; VERTICAL = "vertical"; NORMAL = "normal"; DISABLED = "disabled"; SUNKEN = "sunken"; RAISED = "raised"; GROOVE = "groove"; RIDGE = "ridge"; FLAT = "flat"; SINGLE = "single"; MULTIPLE = "multiple"; WORD = "word"

_proxylar = []
def _px(f):
    p = create_proxy(f); _proxylar.append(p); return p

def _xavfsiz(f, *a):
    try:
        return f(*a)
    except Exception as e:
        import traceback, sys
        sys.stderr.write("Xato (tugma buyrug'ida): %s: %s\n" % (type(e).__name__, e))

def _shrift(f):
    if not f: return ""
    if isinstance(f, str): f = f.split()
    f = list(f)
    s = ""
    if len(f) > 1: s += "font-size:%spx;" % (int(f[1]) * 1.33 if str(f[1]).lstrip("-").isdigit() else 14)
    if f: s += "font-family:'%s',sans-serif;" % f[0]
    if len(f) > 2 and "bold" in str(f[2:]): s += "font-weight:700;"
    if len(f) > 2 and "italic" in str(f[2:]): s += "font-style:italic;"
    return s

class _Var:
    _bosh = ""
    def __init__(self, master=None, value=None, name=None):
        self._v = self._bosh if value is None else value
        self._kuz = []
    def get(self): return self._v
    def set(self, v):
        self._v = v
        for f in self._kuz: f()
    def trace_add(self, mode, cb): self._kuz.append(lambda: cb("", "", mode))
class StringVar(_Var): _bosh = ""
class IntVar(_Var):
    _bosh = 0
    def get(self):
        try: return int(self._v)
        except Exception: return 0
class DoubleVar(_Var):
    _bosh = 0.0
    def get(self):
        try: return float(self._v)
        except Exception: return 0.0
class BooleanVar(_Var):
    _bosh = False
    def get(self): return bool(self._v)

class Misc:
    _teg = "div"; _sinf = "tkw"
    def __init__(self, master=None, cnf=None, **kw):
        self.master = master if master is not None else _ildiz()
        self.el = js.document.createElement(self._teg)
        self.el.className = self._sinf
        self._opts = {}
        self._qur()
        self.configure(**kw)
    def _qur(self): pass
    def _konteyner(self): return self.el
    def configure(self, cnf=None, **kw):
        if cnf: kw.update(cnf)
        for k, v in kw.items():
            self._opts[k] = v
            self._ozgar(k, v)
    config = configure
    def cget(self, k): return self._opts.get(k)
    def __setitem__(self, k, v): self.configure(**{k: v})
    def __getitem__(self, k): return self.cget(k)
    def _ozgar(self, k, v):
        st = self.el.style
        if k in ("bg", "background"): st.background = str(v)
        elif k in ("fg", "foreground"): st.color = str(v)
        elif k == "font": st.cssText = st.cssText + _shrift(v)
        elif k == "width": st.minWidth = "%sch" % v
        elif k == "height" and self._teg != "textarea": st.minHeight = "%sem" % (float(v) * 1.6)
        elif k == "padx": st.paddingLeft = st.paddingRight = "%spx" % v
        elif k == "pady": st.paddingTop = st.paddingBottom = "%spx" % v
        elif k in ("bd", "borderwidth"): st.borderWidth = "%spx" % v
        elif k == "relief" and v in ("sunken", "groove", "ridge", "solid"): st.borderStyle = "solid"
        elif k == "state": self.el.disabled = (v == "disabled")
        elif k == "cursor": pass
    def _joyla(self):
        if self.el.parentNode is None:
            self.master._konteyner().appendChild(self.el)
    def pack(self, side="top", fill=None, expand=False, padx=0, pady=0, anchor=None, ipadx=0, ipady=0, **kw):
        self._joyla()
        k = self.master._konteyner()
        k.classList.add("tk-pack")
        st = self.el.style
        st.margin = "%spx %spx" % (pady if not isinstance(pady, tuple) else pady[0], padx if not isinstance(padx, tuple) else padx[0])
        if side in ("left", "right"):
            st.display = "inline-flex"; st.verticalAlign = "top"
            if side == "right": st.float = "right"
        else:
            st.display = "flex" if self._teg in ("div",) else "block"
        if fill in ("x", "both"): st.width = "calc(100%% - %spx)" % (2 * (padx if isinstance(padx, (int, float)) else 0))
        if ipadx: st.paddingLeft = st.paddingRight = "%spx" % ipadx
        if ipady: st.paddingTop = st.paddingBottom = "%spx" % ipady
        return self
    def grid(self, row=0, column=0, rowspan=1, columnspan=1, padx=0, pady=0, sticky="", **kw):
        self._joyla()
        k = self.master._konteyner()
        k.classList.add("tk-grid")
        st = self.el.style
        st.gridRow = "%d / span %d" % (row + 1, rowspan)
        st.gridColumn = "%d / span %d" % (column + 1, columnspan)
        st.margin = "%spx %spx" % (pady if not isinstance(pady, tuple) else pady[0], padx if not isinstance(padx, tuple) else padx[0])
        if "e" in sticky and "w" in sticky: st.justifySelf = "stretch"
        elif "e" in sticky: st.justifySelf = "end"
        elif "w" in sticky: st.justifySelf = "start"
        return self
    def place(self, x=0, y=0, relx=None, rely=None, **kw):
        self._joyla()
        self.master._konteyner().style.position = "relative"
        st = self.el.style; st.position = "absolute"
        st.left = ("%s%%" % (relx * 100)) if relx is not None else "%spx" % x
        st.top = ("%s%%" % (rely * 100)) if rely is not None else "%spx" % y
        return self
    def pack_forget(self):
        if self.el.parentNode: self.el.parentNode.removeChild(self.el)
    grid_forget = place_forget = destroy = pack_forget
    def bind(self, hodisa, f, add=None):
        nom = {"<Button-1>": "click", "<Button>": "click", "<Double-Button-1>": "dblclick", "<Return>": "keydown", "<KeyRelease>": "keyup", "<Key>": "keydown", "<Enter>": "mouseenter", "<Leave>": "mouseleave", "<FocusIn>": "focus", "<FocusOut>": "blur"}.get(hodisa, "click")
        def h(ev):
            if hodisa == "<Return>" and ev.key != "Enter": return
            _xavfsiz(f, ev)
        self.el.addEventListener(nom, _px(h))
    def focus_set(self): self.el.focus()
    focus = focus_set
    def after(self, ms, f=None, *a):
        if f is None: return
        js.setTimeout(_px(lambda: _xavfsiz(f, *a)), int(ms))
    def update(self): pass
    def update_idletasks(self): pass
    def winfo_width(self): return int(self.el.offsetWidth)
    def winfo_height(self): return int(self.el.offsetHeight)
    def columnconfigure(self, *a, **k): pass
    rowconfigure = grid_columnconfigure = grid_rowconfigure = columnconfigure

_oynalar = []
def _ildiz():
    if not _oynalar: Tk()
    return _oynalar[0]

class Tk(Misc):
    _sinf = "tk-oyna"
    def __init__(self, *a, **kw):
        self.master = None
        self.el = js.document.createElement("div"); self.el.className = "tk-oyna"
        self._sarl = js.document.createElement("div"); self._sarl.className = "tk-sarl"
        self._sarl.innerHTML = "<span class='tk-n'>tk</span><span class='tk-b'><i></i><i></i><i></i></span>"
        self._ich = js.document.createElement("div"); self._ich.className = "tk-ich"
        self.el.appendChild(self._sarl); self.el.appendChild(self._ich)
        self._opts = {}
        _oynalar.append(self)
        js.globalThis.daPyGui().appendChild(self.el)
    def _konteyner(self): return self._ich
    def title(self, t=None):
        if t is None: return self._sarl.querySelector(".tk-n").textContent
        self._sarl.querySelector(".tk-n").textContent = str(t)
    def geometry(self, g=None):
        if not g: return ""
        o = str(g).split("+")[0]
        if "x" in o:
            w, h = o.split("x")
            self._ich.style.width = "min(%spx, 100%%)" % w
            self._ich.style.minHeight = "%spx" % h
    def resizable(self, *a): pass
    def minsize(self, *a): pass
    def maxsize(self, *a): pass
    def iconbitmap(self, *a, **k): pass
    def attributes(self, *a): pass
    def configure(self, cnf=None, **kw):
        for k, v in kw.items():
            if k in ("bg", "background"): self._ich.style.background = str(v)
    config = configure
    def mainloop(self, n=0): pass
    def quit(self): pass
    def destroy(self):
        if self.el.parentNode: self.el.parentNode.removeChild(self.el)
    def protocol(self, *a): pass
Toplevel = Tk

class Frame(Misc):
    _sinf = "tkw tk-frame"
class LabelFrame(Frame):
    _sinf = "tkw tk-frame tk-lframe"
    def _ozgar(self, k, v):
        if k == "text": self.el.setAttribute("data-t", str(v))
        else: Misc._ozgar(self, k, v)

class Label(Misc):
    _teg = "div"; _sinf = "tkw tk-label"
    def _ozgar(self, k, v):
        if k == "text": self.el.textContent = str(v)
        elif k == "textvariable":
            self.el.textContent = str(v.get())
            v._kuz.append(lambda: setattr(self.el, "textContent", str(v.get())))
        elif k == "image": pass
        elif k == "anchor": pass
        elif k == "justify": self.el.style.textAlign = v
        else: Misc._ozgar(self, k, v)

class Message(Label): pass

class Button(Misc):
    _teg = "button"; _sinf = "tkw tk-btn"
    def _qur(self):
        self.el.type = "button"
        self.el.addEventListener("click", _px(lambda e: self.invoke()))
    def invoke(self):
        f = self._opts.get("command")
        if f: return _xavfsiz(f)
    def _ozgar(self, k, v):
        if k == "text": self.el.textContent = str(v)
        elif k == "command": pass
        elif k in ("activebackground", "activeforeground"): pass
        else: Misc._ozgar(self, k, v)

class Entry(Misc):
    _teg = "input"; _sinf = "tkw tk-entry"
    def _qur(self):
        self.el.type = "text"
        self.el.addEventListener("input", _px(lambda e: self._tv and self._tv.set(self.el.value)))
    _tv = None
    def get(self): return str(self.el.value)
    def insert(self, i, s):
        v = str(self.el.value); i = len(v) if i in ("end", END) else int(i)
        self.el.value = v[:i] + str(s) + v[i:]
    def delete(self, a, b=None):
        v = str(self.el.value)
        a = 0 if a in ("0", 0) else (len(v) if a in ("end", END) else int(a))
        b = (a + 1) if b is None else (len(v) if b in ("end", END) else int(b))
        self.el.value = v[:a] + v[b:]
    def _ozgar(self, k, v):
        if k == "show": self.el.type = "password" if v else "text"
        elif k == "textvariable":
            self._tv = v; self.el.value = str(v.get())
            v._kuz.append(lambda: setattr(self.el, "value", str(v.get())))
        elif k == "justify": self.el.style.textAlign = v
        else: Misc._ozgar(self, k, v)

class Text(Misc):
    _teg = "textarea"; _sinf = "tkw tk-text"
    def _ozgar(self, k, v):
        if k == "height": self.el.rows = int(v)
        elif k == "width": self.el.cols = int(v)
        elif k == "wrap": pass
        else: Misc._ozgar(self, k, v)
    def get(self, a="1.0", b="end"): return str(self.el.value) + "\n"
    def insert(self, i, s): self.el.value = str(self.el.value) + str(s)
    def delete(self, a, b=None): self.el.value = ""
    def see(self, *a): pass

class Listbox(Misc):
    _teg = "select"; _sinf = "tkw tk-list"
    def _qur(self): self.el.size = 6
    def _ozgar(self, k, v):
        if k == "height": self.el.size = int(v)
        elif k == "selectmode": self.el.multiple = (v in ("multiple", "extended"))
        else: Misc._ozgar(self, k, v)
    def insert(self, i, *s):
        for x in s:
            o = js.document.createElement("option"); o.textContent = str(x)
            if i in ("end", END) or int(i) >= self.el.options.length: self.el.appendChild(o)
            else: self.el.insertBefore(o, self.el.options.item(int(i)))
    def get(self, a, b=None):
        if b is None: return str(self.el.options.item(int(a)).textContent)
        n = self.el.options.length; b = n - 1 if b in ("end", END) else int(b)
        return tuple(str(self.el.options.item(i).textContent) for i in range(int(a), b + 1))
    def delete(self, a, b=None):
        n = self.el.options.length
        a = int(a) if a not in ("end", END) else n - 1
        b = a if b is None else (n - 1 if b in ("end", END) else int(b))
        for i in range(b, a - 1, -1): self.el.remove(i)
    def curselection(self): return tuple(i for i in range(self.el.options.length) if self.el.options.item(i).selected)
    def size(self): return int(self.el.options.length)

class Checkbutton(Misc):
    _teg = "label"; _sinf = "tkw tk-check"
    def _qur(self):
        self._cb = js.document.createElement("input"); self._cb.type = "checkbox"
        self._t = js.document.createElement("span")
        self.el.appendChild(self._cb); self.el.appendChild(self._t)
        self._cb.addEventListener("change", _px(lambda e: self._ozgardi()))
    def _ozgardi(self):
        v = self._opts.get("variable")
        if v is not None: v.set(self._opts.get("onvalue", 1) if self._cb.checked else self._opts.get("offvalue", 0))
        f = self._opts.get("command")
        if f: _xavfsiz(f)
    def _ozgar(self, k, v):
        if k == "text": self._t.textContent = " " + str(v)
        elif k == "variable":
            self._cb.checked = bool(v.get())
            v._kuz.append(lambda: setattr(self._cb, "checked", v.get() == self._opts.get("onvalue", 1) or v.get() is True))
        elif k in ("command", "onvalue", "offvalue"): pass
        else: Misc._ozgar(self, k, v)

class Radiobutton(Checkbutton):
    def _qur(self):
        Checkbutton._qur(self); self._cb.type = "radio"
    def _ozgardi(self):
        v = self._opts.get("variable")
        if v is not None:
            v.set(self._opts.get("value"))
            for r in _radiolar:
                if r is not self and r._opts.get("variable") is v: r._cb.checked = False
        f = self._opts.get("command")
        if f: _xavfsiz(f)
    def _ozgar(self, k, v):
        if k == "variable":
            _radiolar.append(self)
            self._cb.name = "r%d" % id(v)
            self._cb.checked = (v.get() == self._opts.get("value"))
            v._kuz.append(lambda: setattr(self._cb, "checked", v.get() == self._opts.get("value")))
        elif k == "value":
            var = self._opts.get("variable")
            if var is not None: self._cb.checked = (var.get() == v)
        else: Checkbutton._ozgar(self, k, v)
_radiolar = []

class Scale(Misc):
    _teg = "input"; _sinf = "tkw tk-scale"
    def _qur(self):
        self.el.type = "range"
        self.el.addEventListener("input", _px(lambda e: self._ozgardi()))
    def _ozgardi(self):
        v = self._opts.get("variable")
        if v is not None: v.set(self.get())
        f = self._opts.get("command")
        if f: _xavfsiz(f, str(self.el.value))
    def get(self):
        x = float(self.el.value)
        return int(x) if x == int(x) else x
    def set(self, v): self.el.value = str(v)
    def _ozgar(self, k, v):
        if k in ("from_", "from"): self.el.min = str(v)
        elif k == "to": self.el.max = str(v)
        elif k == "resolution": self.el.step = str(v)
        elif k in ("orient", "label", "command", "variable", "length"): pass
        else: Misc._ozgar(self, k, v)

class Spinbox(Entry):
    def _qur(self): Entry._qur(self); self.el.type = "number"
    def _ozgar(self, k, v):
        if k in ("from_", "from"): self.el.min = str(v); self.el.value = str(v)
        elif k == "to": self.el.max = str(v)
        else: Entry._ozgar(self, k, v)

class Canvas(Misc):
    _teg = "canvas"; _sinf = "tkw tk-canvas"
    def _qur(self):
        self.el.width = 300; self.el.height = 200
        self.ctx = self.el.getContext("2d")
    def _ozgar(self, k, v):
        if k == "width": self.el.width = int(v)
        elif k == "height": self.el.height = int(v)
        elif k in ("bg", "background"): self.el.style.background = str(v)
        else: Misc._ozgar(self, k, v)
    def create_line(self, *c, fill="black", width=1, **k):
        c = [float(x) for x in (c[0] if len(c) == 1 else c)]
        g = self.ctx; g.beginPath(); g.moveTo(c[0], c[1])
        for i in range(2, len(c), 2): g.lineTo(c[i], c[i + 1])
        g.strokeStyle = fill; g.lineWidth = width; g.stroke()
    def create_rectangle(self, x1, y1, x2, y2, fill="", outline="black", width=1, **k):
        g = self.ctx
        if fill: g.fillStyle = fill; g.fillRect(x1, y1, x2 - x1, y2 - y1)
        if outline: g.strokeStyle = outline; g.lineWidth = width; g.strokeRect(x1, y1, x2 - x1, y2 - y1)
    def create_oval(self, x1, y1, x2, y2, fill="", outline="black", width=1, **k):
        g = self.ctx; g.beginPath()
        g.ellipse((x1 + x2) / 2, (y1 + y2) / 2, abs(x2 - x1) / 2, abs(y2 - y1) / 2, 0, 0, 6.2832)
        if fill: g.fillStyle = fill; g.fill()
        if outline: g.strokeStyle = outline; g.lineWidth = width; g.stroke()
    def create_text(self, x, y, text="", fill="black", font=None, **k):
        g = self.ctx; g.fillStyle = fill; g.font = "16px sans-serif"; g.textAlign = "center"; g.fillText(str(text), x, y)
    def delete(self, *a): self.ctx.clearRect(0, 0, self.el.width, self.el.height)

class _MB:
    def showinfo(self, title="", message="", **k): js.alert(str(title) + "\n\n" + str(message)); return "ok"
    showwarning = showerror = showinfo
    def askyesno(self, title="", message="", **k): return bool(js.confirm(str(title) + "\n\n" + str(message)))
    askokcancel = askyesno
    def askquestion(self, title="", message="", **k): return "yes" if js.confirm(str(title) + "\n\n" + str(message)) else "no"
messagebox = _MB()

class _SD:
    def askstring(self, title="", prompt="", **k):
        v = js.prompt(str(prompt)); return None if v is None else str(v)
    def askinteger(self, title="", prompt="", **k):
        v = js.prompt(str(prompt)); return None if v is None else int(v)
    def askfloat(self, title="", prompt="", **k):
        v = js.prompt(str(prompt)); return None if v is None else float(v)
simpledialog = _SD()

import sys as _sys, types as _types
_m = _types.ModuleType("tkinter.messagebox")
for _k in ("showinfo", "showwarning", "showerror", "askyesno", "askokcancel", "askquestion"): setattr(_m, _k, getattr(messagebox, _k))
_sys.modules["tkinter.messagebox"] = _m
_s = _types.ModuleType("tkinter.simpledialog")
for _k in ("askstring", "askinteger", "askfloat"): setattr(_s, _k, getattr(simpledialog, _k))
_sys.modules["tkinter.simpledialog"] = _s
ttk = _types.ModuleType("tkinter.ttk")
for _k in ("Frame", "Label", "Button", "Entry", "Checkbutton", "Radiobutton", "Scale", "Spinbox", "LabelFrame"): setattr(ttk, _k, globals()[_k])
ttk.Combobox = Spinbox
_sys.modules["tkinter.ttk"] = ttk
`;

  /* ================= Xatolar uchun o'zbekcha izohlar ================= */
  var IZOH = {
    SyntaxError: "Sintaksis xatosi: Python bu qatorni «tushunmadi». Qavslar, qo'shtirnoqlar, ikki nuqta (:) va operatorlarni tekshiring.",
    IndentationError: "Chekinish xatosi: if, for, while, def kabi qatordan keyingi qator 4 ta bo'sh joy bilan ichkariga surilishi kerak (yoki ortiqcha surilgan).",
    TabError: "Chekinishda Tab va bo'sh joy aralashib ketgan. Faqat 4 ta bo'sh joydan foydalaning.",
    NameError: "Bunday nom topilmadi: o'zgaruvchi yoki funksiya hali yaratilmagan yoki nomi xato yozilgan (katta-kichik harf ham muhim!).",
    TypeError: "Tur xatosi: amal mos kelmaydigan turdagi qiymatlarga qo'llanmoqda. Masalan, matnga son qo'shib bo'lmaydi — int() yoki str() bilan aylantiring.",
    ValueError: "Qiymat xatosi: tur to'g'ri, lekin qiymat mos emas. Masalan, int(\"salom\") — bu matnni songa aylantirib bo'lmaydi.",
    ZeroDivisionError: "Nolga bo'lish mumkin emas! Bo'luvchi 0 bo'lmasligini if bilan tekshiring.",
    IndexError: "Indeks chegaradan tashqarida: ro'yxatda bunday tartib raqamli element yo'q. Esda tuting: indeks 0 dan boshlanadi.",
    KeyError: "Lug'atda bunday kalit yo'q. Kalit nomini tekshiring yoki .get() metodidan foydalaning.",
    AttributeError: "Bu obyektda bunday metod yoki xususiyat yo'q. Nomini tekshiring (masalan, list uchun .append, str uchun .upper).",
    ModuleNotFoundError: "Bunday modul topilmadi. Nomini tekshiring. Brauzerdagi Pythonda ba'zi kutubxonalar (masalan, pygame) ishlamaydi — ularni kompyuterda sinang.",
    ImportError: "Import xatosi: moduldan bunday nom topilmadi.",
    RecursionError: "Rekursiya juda chuqurlashib ketdi: funksiya o'zini to'xtovsiz chaqiryapti. To'xtash shartini (bazaviy holat) tekshiring.",
    EOFError: "input() yana qiymat so'radi, lekin kiritiladigan qiymatlar tugadi. «Kiritiladigan qiymatlar» maydoniga yana qator qo'shing.",
    CheksizSikl: "Dastur juda uzoq ishladi va to'xtatildi. Ehtimol, sikl shartida xato bor yoki o'zgaruvchi o'zgarmayapti (cheksiz sikl).",
    FileNotFoundError: "Bunday fayl topilmadi. Avval faylni yarating (open(..., \"w\")) yoki nomini tekshiring.",
    OverflowError: "Son juda katta bo'lib ketdi.",
    UnboundLocalError: "Funksiya ichida o'zgaruvchiga qiymat berilmasdan oldin ishlatildi. global kalit so'zi yoki parametrdan foydalaning.",
    AssertionError: "assert sharti bajarilmadi.",
    KeyboardInterrupt: "Dastur to'xtatildi."
  };

  /* ================= Pyodide yuklash ================= */
  var pyPromise = null, py = null, joriy = null;
  function holat(m) { $$(".py-holat").forEach(function (h) { h.textContent = m; }); }
  function yukla() {
    if (pyPromise) { return pyPromise; }
    pyPromise = new Promise(function (ok, no) {
      var s = document.createElement("script");
      s.src = PYODIDE_URL + "pyodide.js";
      s.onload = function () {
        window.loadPyodide({ indexURL: PYODIDE_URL }).then(function (p) {
          py = p;
          p.FS.mkdirTree("/shims");
          p.FS.writeFile("/shims/turtle.py", PY_TURTLE);
          p.FS.writeFile("/shims/tkinter.py", PY_TK);
          p.runPython("import sys\nsys.path.insert(0, '/shims')\n" + PY_RUNTIME.replace("_LIMIT = [3000000]", "_LIMIT = [" + LIMIT + "]").replace("_TLIM = [400]", "_TLIM = [" + TRACE_LIMIT + "]"));
          ok(p);
        }, no);
      };
      s.onerror = function () { no(new Error("Pyodide yuklanmadi")); };
      document.head.appendChild(s);
    });
    pyPromise.catch(function () { pyPromise = null; });
    return pyPromise;
  }

  // JS <-> Python ko'priklari: joriy ishga tushirilgan vidjet orqali ishlaydi
  var guiCtx = null; // tugma bosilganda (dastur tugagandan keyin) print() shu vidjetga yoziladi
  window.daPyOut = function (s, tur) { var c = joriy || guiCtx; if (c) { c.yoz(String(s), tur); } };
  window.daPyOutLen = function () { return joriy ? joriy.chiqLen : 0; };
  window.daPyIn = function (prompt) {
    if (!joriy) { return null; }
    if (joriy.kirish.length) { return joriy.kirish.shift(); }
    if (joriy.jim) { return null; }
    var v = window.prompt(prompt ? String(prompt) : "Qiymat kiriting:", "");
    return v === null ? null : v;
  };
  window.daPyGui = function () { return joriy && joriy.gui ? (joriy.gui.hidden = false, joriy.gui) : document.body; };
  window.daPyTurtle = function (d) { if (joriy && joriy.turtle) { joriy.turtle(d); } };

  function ishgaTushir(w, kod, opts) {
    opts = opts || {};
    return yukla().then(function (p) {
      var need = /^\s*(import|from)\s+(numpy|matplotlib|pandas|sklearn|scipy|sqlite3)/m.test(kod);
      var oldin = need ? (holat("Kutubxona yuklanmoqda (bir marta)…"), p.loadPackagesFromImports(kod)) : Promise.resolve();
      // hashlib: Pyodide'ning standart hashlib'ida pbkdf2_hmac/scrypt yo'q — OpenSSL'li "hashlib" paketini bir marta yuklaymiz
      if (/\bhashlib\b/.test(kod) && !p.__hashlibTayyor) {
        oldin = oldin.then(function () {
          return p.loadPackage("hashlib").then(function () {
            p.__hashlibTayyor = true;
            p.runPython("import sys, importlib\nif 'hashlib' in sys.modules: importlib.reload(sys.modules['hashlib'])");
          }).catch(function () { p.__hashlibTayyor = true; });
        });
      }
      return oldin.then(function () { return p; });
    }).then(function (p) {
      joriy = w;
      w.chiqLen = 0;
      var fn = p.globals.get("_ishga_tushir");
      var r = fn(kod, opts.iz ? "iz" : (opts.tez ? "tez" : "oddiy"));
      var res = r.toJs ? r.toJs() : r;
      if (r.destroy) { r.destroy(); }
      fn.destroy();
      if (w.gui && w.gui.childNodes.length) { guiCtx = w; }
      joriy = null;
      return { xato: res[0], qadamlar: res[1] };
    });
  }

  /* ================= Sintaksisni bo'yash ================= */
  var KW = "False|None|True|and|as|assert|async|await|break|class|continue|def|del|elif|else|except|finally|for|from|global|if|import|in|is|lambda|nonlocal|not|or|pass|raise|return|try|while|with|yield";
  var BI = "print|input|int|float|str|bool|len|range|list|dict|set|tuple|type|abs|round|min|max|sum|sorted|reversed|enumerate|zip|map|filter|open|isinstance|chr|ord|pow|divmod|any|all|help|id|super|object|format|hex|bin|oct";
  var RE = new RegExp("(#[^\\n]*)|(\"\"\"[\\s\\S]*?(?:\"\"\"|$)|'''[\\s\\S]*?(?:'''|$)|[rbfuRBFU]{0,2}\"(?:\\\\.|[^\"\\\\\\n])*\"?|[rbfuRBFU]{0,2}'(?:\\\\.|[^'\\\\\\n])*'?)|\\b(" + KW + ")\\b|\\b(" + BI + ")(?=\\s*\\()|\\b(\\d+(?:\\.\\d+)?(?:e[+-]?\\d+)?)\\b|(\\bdef\\b|\\bclass\\b)", "g");
  function boya(s) {
    var out = "", last = 0, m;
    RE.lastIndex = 0;
    while ((m = RE.exec(s))) {
      out += esc(s.slice(last, m.index));
      var c = m[1] ? "c" : m[2] ? "s" : m[3] ? "k" : m[4] ? "b" : m[5] ? "n" : "";
      out += "<span class='t" + c + "'>" + esc(m[0]) + "</span>";
      last = RE.lastIndex;
      if (m[0] === "") { RE.lastIndex++; }
    }
    return out + esc(s.slice(last)) + "\n";
  }

  /* ================= Muharrir ================= */
  function muharrir(kod, rows) {
    var wrap = el("div", "pe-wrap");
    var gut = el("div", "pe-gut"), box = el("div", "pe-box"), pre = el("pre", "pe-hl"), ta = el("textarea", "pe-ta");
    ta.spellcheck = false; ta.autocapitalize = "off"; ta.setAttribute("autocomplete", "off"); ta.setAttribute("autocorrect", "off");
    ta.setAttribute("aria-label", "Python kodi");
    ta.value = kod;
    box.appendChild(pre); box.appendChild(ta); wrap.appendChild(gut); wrap.appendChild(box);
    function upd() {
      pre.innerHTML = boya(ta.value);
      var n = ta.value.split("\n").length, h = "";
      for (var i = 1; i <= n; i++) { h += "<span>" + i + "</span>"; }
      gut.innerHTML = h;
      var r = Math.max(rows || 6, Math.min(n + 1, 26));
      box.style.height = (r * 1.55 + 1.3) + "em";
    }
    ta.addEventListener("input", upd);
    ta.addEventListener("scroll", function () { pre.scrollTop = ta.scrollTop; pre.scrollLeft = ta.scrollLeft; gut.scrollTop = ta.scrollTop; });
    ta.addEventListener("keydown", function (e) {
      if (e.key === "Tab") {
        e.preventDefault();
        var a = ta.selectionStart, b = ta.selectionEnd, v = ta.value;
        if (e.shiftKey) {
          var ls = v.lastIndexOf("\n", a - 1) + 1;
          if (v.substr(ls, 4) === "    ") { ta.value = v.slice(0, ls) + v.slice(ls + 4); ta.selectionStart = ta.selectionEnd = Math.max(ls, a - 4); }
        } else { ta.value = v.slice(0, a) + "    " + v.slice(b); ta.selectionStart = ta.selectionEnd = a + 4; }
        upd();
      } else if (e.key === "Enter" && !e.ctrlKey && !e.metaKey) {
        var p = ta.selectionStart, val = ta.value, ls2 = val.lastIndexOf("\n", p - 1) + 1, line = val.slice(ls2, p);
        var ind = line.match(/^ */)[0]; if (/:\s*$/.test(line)) { ind += "    "; }
        e.preventDefault();
        ta.value = val.slice(0, p) + "\n" + ind + val.slice(ta.selectionEnd);
        ta.selectionStart = ta.selectionEnd = p + 1 + ind.length; upd();
      }
    });
    upd();
    return { el: wrap, ta: ta, get: function () { return ta.value; }, set: function (v) { ta.value = v; upd(); } };
  }

  /* ================= Turtle chizish ================= */
  function turtleChiz(cv, d) {
    var W = cv.width = 480, H = cv.height = 360, g = cv.getContext("2d");
    var cx = W / 2, cy = H / 2;
    var cmds = d.b || [], i = 0, bg = d.bg || "white";
    var tl = {}; // id -> {x,y,h,vis,speed}
    var qatlam = document.createElement("canvas"); qatlam.width = W; qatlam.height = H; var q = qatlam.getContext("2d");
    q.fillStyle = bg; q.fillRect(0, 0, W, H);
    function P(x, y) { return [cx + x, cy - y]; }
    function bosh(t) {
      g.drawImage(qatlam, 0, 0);
      Object.keys(tl).forEach(function (k) {
        var s = tl[k]; if (!s.vis) { return; }
        var p = P(s.x, s.y), a = -s.h * Math.PI / 180;
        g.save(); g.translate(p[0], p[1]); g.rotate(a);
        g.fillStyle = "#39FF88"; g.strokeStyle = "#0B1020"; g.lineWidth = 1.5;
        g.beginPath(); g.moveTo(10, 0); g.lineTo(-7, 6); g.lineTo(-3, 0); g.lineTo(-7, -6); g.closePath(); g.fill(); g.stroke(); g.restore();
      });
    }
    function bitta(c) {
      var id = c[0], op = c[1]; var s = tl[id] || (tl[id] = { x: 0, y: 0, h: 0, vis: true, speed: 3 });
      if (op === "line") { var a = P(c[2], c[3]), b = P(c[4], c[5]); q.strokeStyle = c[6]; q.lineWidth = c[7]; q.lineCap = "round"; q.beginPath(); q.moveTo(a[0], a[1]); q.lineTo(b[0], b[1]); q.stroke(); s.x = c[4]; s.y = c[5]; }
      else if (op === "move") { s.x = c[2]; s.y = c[3]; }
      else if (op === "pos") { s.x = c[2]; s.y = c[3]; s.h = c[4]; }
      else if (op === "dot") { var p = P(c[2], c[3]); q.fillStyle = c[5]; q.beginPath(); q.arc(p[0], p[1], c[4] / 2, 0, 7); q.fill(); }
      else if (op === "fill") { q.fillStyle = c[3]; q.beginPath(); c[2].forEach(function (pt, k) { var pp = P(pt[0], pt[1]); if (k) { q.lineTo(pp[0], pp[1]); } else { q.moveTo(pp[0], pp[1]); } }); q.closePath(); q.fill(); }
      else if (op === "text") { var pt2 = P(c[2], c[3]); var f = c[7] || []; q.fillStyle = c[5]; q.font = (/bold/.test(String(f[2] || "")) ? "bold " : "") + Math.round((+f[1] || 12) * 1.33) + "px " + (f[0] || "Arial") + ",sans-serif"; q.textAlign = ({ left: "left", center: "center", right: "right" })[c[6]] || "left"; q.fillText(c[4], pt2[0], pt2[1]); }
      else if (op === "bg") { bg = c[2]; q.fillStyle = bg; q.fillRect(0, 0, W, H); }
      else if (op === "clear") { q.fillStyle = bg; q.fillRect(0, 0, W, H); }
      else if (op === "vis") { s.vis = c[2]; }
      else if (op === "speed") { s.speed = c[2]; }
    }
    var tez = 0;
    cmds.forEach(function (c) { if (c[1] === "speed" && c[2] === 0) { tez = 1; } });
    var bir = tez ? cmds.length : Math.max(1, Math.round(cmds.length / 160));
    function kadr() {
      for (var k = 0; k < bir && i < cmds.length; k++, i++) { bitta(cmds[i]); }
      bosh();
      if (i < cmds.length) { cv._raf = requestAnimationFrame(kadr); }
    }
    if (cv._raf) { cancelAnimationFrame(cv._raf); }
    kadr();
  }

  /* ================= w-py vidjeti ================= */
  var sanoq = 0;
  function pyVidjet(w) {
    sanoq++;
    if (!w.id) { w.id = "py" + sanoq; }
    var kodEl = $("script.kod", w), testEl = $("script.testlar", w), yechEl = $("script.yechim", w);
    var asl = dedent(kodEl ? kodEl.textContent : "");
    var testlar = null; try { testlar = testEl ? JSON.parse(testEl.textContent) : null; } catch (e) { console.error("testlar JSON", e); }
    var yechim = yechEl ? dedent(yechEl.textContent) : null;
    var PFX = (window.KG && window.KG.prefix) || "da26:";
    var kalit = PFX + (window.KG && window.KG.meta && window.KG.meta.id || location.pathname) + ":kod:" + w.id;
    var saqlangan = null; try { saqlangan = localStorage.getItem(kalit); } catch (e) { }
    w.classList.add("widget", "pyw");
    var head = el("div", "w-head", "<span class='w-badge'>" + (testlar ? "Kod topshiriq" : "Python") + "</span><span class='w-title'>" + esc(w.dataset.title || "Kodni ishga tushiring") + "</span><span class='w-score'></span>");
    w.insertBefore(head, w.firstChild);
    if (w.dataset.desc) { head.insertAdjacentElement("afterend", el("p", "w-desc", w.dataset.desc)); }
    var ed = muharrir(saqlangan != null ? saqlangan : asl, +w.dataset.rows || 0);
    w.appendChild(ed.el);
    var stdinBox = null;
    var inputBor = /\binput\s*\(/.test(asl) || w.hasAttribute("data-stdin");
    if (inputBor) {
      stdinBox = el("div", "pe-stdin", "<label>⌨ Kiritiladigan qiymatlar <small>(har qatorda bittasi; bo'sh qolsa, dastur o'zi so'raydi)</small></label><textarea rows='2' spellcheck='false'></textarea>");
      $("textarea", stdinBox).value = (w.dataset.stdin || "").replace(/\\n/g, "\n");
      w.appendChild(stdinBox);
    }
    var bar = el("div", "pe-bar");
    var bRun = el("button", "btn primary sm", "▶ Ishga tushirish"); bRun.type = "button"; bRun.title = "Ctrl+Enter";
    bar.appendChild(bRun);
    var bTest = null, bIz = null, bYech = null;
    if (testlar) { bTest = el("button", "btn sm pe-test", "🧪 Tekshirish"); bTest.type = "button"; bar.appendChild(bTest); }
    if (w.hasAttribute("data-trace")) { bIz = el("button", "btn sm", "👣 Qadamma-qadam"); bIz.type = "button"; bar.appendChild(bIz); }
    var bReset = el("button", "btn sm", "↺ Asl kod"); bReset.type = "button"; bar.appendChild(bReset);
    if (yechim) { bYech = el("button", "btn sm pe-yech", "💡 Yechimni ko'rish"); bYech.type = "button"; bar.appendChild(bYech); }
    bar.appendChild(el("span", "py-holat"));
    w.appendChild(bar);
    var out = el("pre", "pe-out"); out.setAttribute("aria-live", "polite"); out.innerHTML = "<span class='pe-ph'>Natija shu yerda chiqadi…</span>";
    w.appendChild(out);
    var cv = null, gui = el("div", "pe-gui"); gui.hidden = true; w.appendChild(gui);
    if (/\bturtle\b/.test(asl) || w.hasAttribute("data-turtle")) { cv = el("canvas", "pe-turtle"); cv.width = 480; cv.height = 360; cv.hidden = true; w.appendChild(cv); }
    var tres = el("div", "pe-tests"); w.appendChild(tres);
    var izBox = el("div", "pe-iz"); izBox.hidden = true; w.appendChild(izBox);
    var hint = el("div", "pe-hint"); hint.hidden = true; w.appendChild(hint);

    var saqTo;
    ed.ta.addEventListener("input", function () { clearTimeout(saqTo); saqTo = setTimeout(function () { try { localStorage.setItem(kalit, ed.get()); } catch (e) { } }, 500); });
    ed.ta.addEventListener("keydown", function (e) { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); run(); } });

    var ctx = {
      kirish: [], jim: false, chiqLen: 0, gui: gui,
      yoz: function (s, tur) {
        ctx.chiqLen += s.length;
        var ph = out.querySelector(".pe-ph"); if (ph) { ph.remove(); }
        var sp = document.createElement("span"); sp.className = tur === "err" ? "pe-err" : tur === "in" ? "pe-in" : ""; sp.textContent = s; out.appendChild(sp);
      },
      turtle: function (d) { if (!cv) { cv = el("canvas", "pe-turtle"); w.insertBefore(cv, tres); } cv.hidden = false; turtleChiz(cv, d); }
    };

    function xatoKorsat(x) {
      if (!x) { hint.hidden = true; return; }
      var tur = x[0], msg = x[1], q = x[2];
      var sp = el("span", "pe-err", "\n⚠ " + esc(tur) + (q ? " (" + q + "-qator)" : "") + ": " + esc(msg));
      out.appendChild(sp);
      hint.hidden = false;
      hint.innerHTML = "<b>🤖 Pyto maslahati:</b> " + esc(IZOH[tur] || "Xato xabarini diqqat bilan o'qing: oxirgi qatorda xato turi va sababi yozilgan.") + (q ? " <span class='pe-q'>Qarang: " + q + "-qator.</span>" : "");
    }
    function tayyorla() {
      out.innerHTML = ""; hint.hidden = true; gui.innerHTML = ""; gui.hidden = true; if (cv) { cv.hidden = true; }
      ctx.kirish = stdinBox ? $("textarea", stdinBox).value.split("\n").filter(function (s, i, a) { return !(i === a.length - 1 && s === ""); }) : [];
      ctx.jim = false;
    }
    function busy(b) { [bRun, bTest, bIz].forEach(function (x) { if (x) { x.disabled = b; } }); }
    function run() {
      busy(true); tayyorla();
      holat(py ? "" : "⏳ Python yuklanmoqda (faqat birinchi marta, ~10 MB)…");
      var t0 = performance.now();
      ishgaTushir(ctx, ed.get(), { tez: w.hasAttribute("data-tez") }).then(function (r) {
        if (!out.textContent) { out.innerHTML = "<span class='pe-ph'>" + (gui.childNodes.length ? "(dastur oynasi pastda ochildi 👇)" : cv && !cv.hidden ? "(rasm pastda chizildi 👇)" : "(dastur hech narsa chiqarmadi)") + "</span>"; }
        xatoKorsat(r.xato);
        holat(r.xato ? "" : "✓ " + Math.round(performance.now() - t0) + " ms");
        if (!r.xato && window.KG && !testlar) { /* oddiy ishga tushirish ballga ta'sir qilmaydi */ }
      }).catch(function (e) { out.textContent = "Python yuklanmadi: internet aloqasini tekshirib, sahifani yangilang.\n" + e; holat(""); }).then(function () { busy(false); });
    }
    function test() {
      busy(true); tres.innerHTML = ""; holat(py ? "" : "⏳ Python yuklanmoqda…");
      var kod = ed.get(), i = 0, got = 0, html = [];
      function norm(s) { return String(s).replace(/\r/g, "").split("\n").map(function (l) { return l.replace(/\s+$/, ""); }).join("\n").replace(/\n+$/, ""); }
      function keyingi() {
        if (i >= testlar.length) {
          tres.innerHTML = "<div class='pe-tsum " + (got === testlar.length ? "ok" : "no") + "'>" + (got === testlar.length ? "🎉 Barcha testlar o'tdi! +" + (testlar.length * 10) + " XP" : "Testlar: " + got + " / " + testlar.length + " o'tdi. Xato chiqqan holatni ko'rib, kodni tuzating.") + "</div>" + html.join("");
          $(".w-score", w).textContent = got + " / " + testlar.length;
          if (window.KG) { window.KG.setScore(w.id, got, testlar.length, w.dataset.title || "Kod topshiriq"); }
          holat(""); busy(false); return;
        }
        var t = testlar[i];
        var buf = { kirish: String(t["in"] || "").split("\n"), jim: true, chiqLen: 0, gui: gui, s: "", yoz: function (s, tur) { if (tur !== "in") { buf.s += s; } buf.chiqLen += s.length; }, turtle: function () { } };
        ishgaTushir(buf, kod, { tez: w.hasAttribute("data-tez") }).then(function (r) {
          var chiq = norm(buf.s), kut = norm(t.out), ok;
          if (t.bor) { ok = !r.xato && t.bor.every(function (x) { return chiq.indexOf(x) >= 0; }); }
          else { ok = !r.xato && chiq === kut; }
          if (ok) { got++; }
          html.push("<details class='pe-t " + (ok ? "ok" : "no") + "'><summary>" + (ok ? "✓" : "✕") + " Test " + (i + 1) + (t.nom ? ": " + esc(t.nom) : "") + "</summary><div><b>Kiritildi:</b><code>" + esc(t["in"] || "—") + "</code><b>Kutilgan natija:</b><code>" + esc(t.bor ? "… " + t.bor.join(" … ") + " …" : t.out) + "</code><b>Sizning natijangiz:</b><code>" + esc(r.xato ? r.xato[0] + ": " + r.xato[1] : buf.s || "(bo'sh)") + "</code></div></details>");
          i++; keyingi();
        }).catch(function (e) { tres.textContent = "Python yuklanmadi: " + e; holat(""); busy(false); });
      }
      keyingi();
    }
    function iz() {
      busy(true); tayyorla(); holat(py ? "" : "⏳ Python yuklanmoqda…");
      ctx.jim = true;
      var kod = ed.get();
      var yozuv = []; var eskiYoz = ctx.yoz; var matn = "";
      ctx.yoz = function (s, tur) { matn += s; ctx.chiqLen += s.length; };
      ishgaTushir(ctx, kod, { iz: true }).then(function (r) {
        ctx.yoz = eskiYoz;
        izKorsat(izBox, kod, r.qadamlar, matn, r.xato);
        out.textContent = matn || ""; if (!matn) { out.innerHTML = "<span class='pe-ph'>(chiqish yo'q)</span>"; }
        xatoKorsat(r.xato); holat("");
      }).catch(function (e) { ctx.yoz = eskiYoz; out.textContent = "Python yuklanmadi: " + e; holat(""); }).then(function () { busy(false); });
    }
    bRun.addEventListener("click", run);
    if (bTest) { bTest.addEventListener("click", test); }
    if (bIz) { bIz.addEventListener("click", iz); }
    bReset.addEventListener("click", function () { if (ed.get() !== asl && !confirm("Kodingiz o'chib, asl kod qaytariladi. Davom etasizmi?")) { return; } ed.set(asl); try { localStorage.removeItem(kalit); } catch (e) { } });
    if (bYech) { bYech.addEventListener("click", function () { if (!confirm("Avval o'zingiz urinib ko'rdingizmi? Yechimni ko'rsam, o'rganish samarasi kamayadi.")) { return; } ed.set(yechim); }); }
    // oldingi test natijasi
    try { var p = JSON.parse(localStorage.getItem(PFX + (window.KG && window.KG.meta.id) + ":score:" + w.id) || "null"); if (p) { $(".w-score", w).textContent = "Oldingi natija: " + p.got + " / " + p.total; } } catch (e) { }
  }

  /* ================= Qadamma-qadam ko'rsatkich ================= */
  function izKorsat(box, kod, qadamlar, matn, xato) {
    box.hidden = false;
    var lines = kod.split("\n");
    if (!qadamlar || !qadamlar.length) { box.innerHTML = "<p class='w-desc'>Qadamlar yozib olinmadi" + (xato ? " — kodda xato bor." : ".") + "</p>"; return; }
    box.innerHTML = "<div class='iz-top'><b>👣 Qadamma-qadam bajarilish</b><span class='iz-n'></span></div>" +
      "<div class='iz-grid'><div class='iz-kod'></div><div class='iz-yon'><div class='iz-stek'></div><table class='iz-var'><thead><tr><th>O'zgaruvchi</th><th>Qiymat</th><th>Turi</th></tr></thead><tbody></tbody></table><div class='iz-lab'>Ekranga chiqqan:</div><pre class='iz-out'></pre></div></div>" +
      "<div class='iz-nav'><button class='btn sm' data-k='bosh' type='button'>⏮</button><button class='btn sm' data-k='orqa' type='button'>◀ Oldingi</button><input type='range' min='0' value='0'><button class='btn sm primary' data-k='old' type='button'>Keyingi ▶</button><button class='btn sm' data-k='oxir' type='button'>⏭</button><button class='btn sm' data-k='avto' type='button'>▶▶ Avto</button></div>";
    var kd = $(".iz-kod", box);
    kd.innerHTML = lines.map(function (l, i) { return "<div class='iz-l' data-n='" + (i + 1) + "'><span class='iz-no'>" + (i + 1) + "</span><code>" + (boya(l).replace(/\n$/, "") || " ") + "</code></div>"; }).join("");
    var sl = $("input", box); sl.max = qadamlar.length - 1;
    var k = 0, avto = null, oldingi = {};
    function show(i) {
      k = Math.max(0, Math.min(qadamlar.length - 1, i)); sl.value = k;
      var q = qadamlar[k];
      $$(".iz-l", kd).forEach(function (d) { d.classList.toggle("on", +d.dataset.n === q[0]); });
      var cur = $(".iz-l.on", kd); if (cur) { var top = cur.offsetTop - kd.clientHeight / 2; kd.scrollTop = top; }
      $(".iz-n", box).textContent = "Qadam " + (k + 1) + " / " + qadamlar.length + " · " + (q[0] ? q[0] + "-qator bajarilmoqchi" : "dastur tugadi ✅");
      $(".iz-stek", box).innerHTML = "📚 Chaqiruvlar steki: <b>" + esc(q[3] || "asosiy") + "</b>";
      var prev = k > 0 ? qadamlar[k - 1] : null, pm = {};
      if (prev) { prev[1].forEach(function (v) { pm[v[0]] = v[1]; }); }
      var rows = q[1].map(function (v) { var yangi = !(v[0] in pm) || pm[v[0]] !== v[1]; return "<tr" + (yangi && prev ? " class='yangi'" : "") + "><td>" + esc(v[0]) + "</td><td>" + esc(v[1]) + "</td><td>" + esc(v[2]) + "</td></tr>"; });
      if (q[2] && q[2].length) { rows.push("<tr class='glob'><td colspan='3'>global o'zgaruvchilar</td></tr>"); q[2].forEach(function (v) { rows.push("<tr><td>" + esc(v[0]) + "</td><td>" + esc(v[1]) + "</td><td>" + esc(v[2]) + "</td></tr>"); }); }
      $("tbody", box).innerHTML = rows.join("") || "<tr><td colspan='3' style='color:var(--muted)'>hali o'zgaruvchi yo'q</td></tr>";
      $(".iz-out", box).textContent = matn.slice(0, q[4]) || " ";
    }
    box.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-k]"); if (!b) { return; }
      var c = b.dataset.k;
      if (c === "bosh") { show(0); } else if (c === "orqa") { show(k - 1); } else if (c === "old") { show(k + 1); } else if (c === "oxir") { show(qadamlar.length - 1); }
      else if (c === "avto") {
        if (avto) { clearInterval(avto); avto = null; b.textContent = "▶▶ Avto"; return; }
        b.textContent = "⏸ To'xtatish";
        avto = setInterval(function () { if (k >= qadamlar.length - 1) { clearInterval(avto); avto = null; b.textContent = "▶▶ Avto"; return; } show(k + 1); }, 700);
      }
    });
    sl.addEventListener("input", function () { show(+sl.value); });
    show(0);
    box.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  /* ================= w-trace: faqat ko'rsatish uchun qadamma-qadam ================= */
  function traceVidjet(w) {
    var kodEl = $("script.kod", w); var kod = dedent(kodEl ? kodEl.textContent : "");
    w.classList.add("widget", "pyw");
    var head = el("div", "w-head", "<span class='w-badge'>Vizualizator</span><span class='w-title'>" + esc(w.dataset.title || "Dastur qanday bajariladi?") + "</span><span class='w-score'></span>");
    w.insertBefore(head, w.firstChild);
    w.appendChild(el("p", "w-desc", w.dataset.desc || "«Boshlash» tugmasini bosing va har bir qadamda qaysi qator bajarilayotganini hamda o'zgaruvchilar qanday o'zgarishini kuzating."));
    var row = el("div", "pe-bar"); var b = el("button", "btn primary sm", "👣 Boshlash"); b.type = "button"; row.appendChild(b); row.appendChild(el("span", "py-holat")); w.appendChild(row);
    var box = el("div", "pe-iz"); box.hidden = true; w.appendChild(box);
    var pre = el("pre", "pe-static"); pre.innerHTML = boya(kod); w.insertBefore(pre, row);
    b.addEventListener("click", function () {
      b.disabled = true; holat(py ? "" : "⏳ Python yuklanmoqda (faqat birinchi marta)…");
      var matn = "";
      var ctx = { kirish: (w.dataset.stdin || "").split("\\n").filter(Boolean), jim: true, chiqLen: 0, gui: null, yoz: function (s) { matn += s; ctx.chiqLen += s.length; }, turtle: function () { } };
      ishgaTushir(ctx, kod, { iz: true }).then(function (r) { pre.hidden = true; izKorsat(box, kod, r.qadamlar, matn, r.xato); holat(""); b.textContent = "↻ Qaytadan"; })
        .catch(function (e) { box.hidden = false; box.textContent = "Python yuklanmadi: " + e; holat(""); }).then(function () { b.disabled = false; });
    });
  }


  /* ================= HTML/CSS/SQL bo'yash (sodda) ================= */
  function boyaWeb(s) {
    var e = esc(s);
    e = e.replace(/(&lt;!--[\s\S]*?--&gt;)/g, "<span class='tc'>$1</span>")
         .replace(/(&lt;\/?)([a-zA-Z][\w-]*)/g, "$1<span class='tk'>$2</span>")
         .replace(/([\w-]+)=(&quot;[^&]*?&quot;)/g, "<span class='tb'>$1</span>=<span class='ts'>$2</span>");
    return e + "\n";
  }
  function boyaSql(s) {
    var KWS = /\b(SELECT|FROM|WHERE|AND|OR|NOT|INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE|TABLE|DROP|ALTER|ADD|PRIMARY|KEY|FOREIGN|REFERENCES|JOIN|INNER|LEFT|RIGHT|FULL|OUTER|ON|GROUP|BY|ORDER|HAVING|LIMIT|OFFSET|AS|DISTINCT|COUNT|SUM|AVG|MIN|MAX|IN|BETWEEN|LIKE|IS|NULL|UNIQUE|DEFAULT|CHECK|INDEX|VIEW|TRIGGER|BEGIN|COMMIT|ROLLBACK|TRANSACTION|ASC|DESC|UNION|ALL|EXISTS|CASE|WHEN|THEN|ELSE|END|INTEGER|TEXT|REAL|VARCHAR|INT|DATE|WITH|OVER|PARTITION)\b/gi;
    var out = "", last = 0, m, re = /(--[^\n]*)|('(?:''|[^'])*'?)|(\b\d+(?:\.\d+)?\b)/g;
    while ((m = re.exec(s))) {
      out += esc(s.slice(last, m.index)).replace(KWS, "<span class='tk'>$&</span>");
      out += "<span class='" + (m[1] ? "tc" : m[2] ? "ts" : "tn") + "'>" + esc(m[0]) + "</span>";
      last = re.lastIndex;
    }
    return out + esc(s.slice(last)).replace(KWS, "<span class='tk'>$&</span>") + "\n";
  }
  function oddiyMuharrir(kod, rows, boyovchi) {
    var ed = muharrir(kod, rows);
    var pre = ed.el.querySelector(".pe-hl");
    function upd() { pre.innerHTML = boyovchi(ed.ta.value); }
    ed.ta.addEventListener("input", upd); upd();
    var eskiSet = ed.set; ed.set = function (v) { eskiSet(v); upd(); };
    return ed;
  }
  function vidjetBosh(w, nishon, sarl) {
    w.classList.add("widget", "pyw");
    var head = el("div", "w-head", "<span class='w-badge'>" + nishon + "</span><span class='w-title'>" + esc(w.dataset.title || sarl) + "</span><span class='w-score'></span>");
    w.insertBefore(head, w.firstChild);
    if (w.dataset.desc) { head.insertAdjacentElement("afterend", el("p", "w-desc", w.dataset.desc)); }
    return head;
  }
  function saqlovchi(w, ed, tur) {
    var PFX = (window.KG && window.KG.prefix) || "kd26:";
    var kalit = PFX + (window.KG && window.KG.meta && window.KG.meta.id || location.pathname) + ":" + tur + ":" + w.id;
    try { var v = localStorage.getItem(kalit); if (v != null) { ed.set(v); } } catch (e) { }
    var to; ed.ta.addEventListener("input", function () { clearTimeout(to); to = setTimeout(function () { try { localStorage.setItem(kalit, ed.get()); } catch (e) { } }, 500); });
    return kalit;
  }

  /* ================= w-sql: SQLite (Pyodide sqlite3) ================= */
  var PY_SQL = String.raw`
import sqlite3, json
def _sql_ishlat(baza, sorov):
    con = sqlite3.connect(":memory:")
    natija = {"jadvallar": [], "xabar": [], "xato": None, "cols": None, "rows": None}
    try:
        if baza.strip(): con.executescript(baza)
    except Exception as e:
        natija["xato"] = "Baza tayyorlashda xato: " + str(e); return json.dumps(natija)
    buf = ""
    try:
        for qator in sorov.splitlines(True):
            buf += qator
            if sqlite3.complete_statement(buf):
                cur = con.execute(buf); buf = ""
                if cur.description:
                    natija["cols"] = [d[0] for d in cur.description]
                    natija["rows"] = [list(r) for r in cur.fetchmany(500)]
                elif cur.rowcount >= 0:
                    natija["xabar"].append("%d ta qator o‘zgardi" % cur.rowcount)
        if buf.strip():
            cur = con.execute(buf)
            if cur.description:
                natija["cols"] = [d[0] for d in cur.description]; natija["rows"] = [list(r) for r in cur.fetchmany(500)]
        con.commit()
    except Exception as e:
        natija["xato"] = type(e).__name__ + ": " + str(e)
    for (t,) in con.execute("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name"):
        cols = [r[1] for r in con.execute("PRAGMA table_info('%s')" % t.replace("'", "''"))]
        n = con.execute("SELECT COUNT(*) FROM \"%s\"" % t.replace('"', '""')).fetchone()[0]
        natija["jadvallar"].append([t, cols, n])
    return json.dumps(natija, default=str)
def _sql_holat(baza, sorov, tekshir):
    con = sqlite3.connect(":memory:")
    try:
        if baza.strip(): con.executescript(baza)
        con.executescript(sorov)
        cur = con.execute(tekshir)
        return json.dumps({"cols": [d[0] for d in cur.description], "rows": [list(r) for r in cur.fetchall()]}, default=str)
    except Exception as e:
        return json.dumps({"xato": type(e).__name__ + ": " + str(e)})
`;
  var sqlTayyor = null;
  function sqlYukla() {
    if (sqlTayyor) { return sqlTayyor; }
    sqlTayyor = yukla().then(function (p) { return p.loadPackage("sqlite3").catch(function () { }).then(function () { p.runPython(PY_SQL); return p; }); });
    sqlTayyor.catch(function () { sqlTayyor = null; });
    return sqlTayyor;
  }
  function jadvalHtml(cols, rows) {
    if (!cols) { return ""; }
    return "<div class='table-wrap sql-nat'><table><thead><tr>" + cols.map(function (c) { return "<th>" + esc(c) + "</th>"; }).join("") + "</tr></thead><tbody>" +
      (rows.length ? rows.map(function (r) { return "<tr>" + r.map(function (v) { return "<td>" + (v === null ? "<i class='nul'>NULL</i>" : esc(v)) + "</td>"; }).join("") + "</tr>"; }).join("") : "<tr><td colspan='" + cols.length + "' style='color:var(--muted)'>(natija bo‘sh — 0 ta qator)</td></tr>") +
      "</tbody></table><small class='sql-n'>" + rows.length + " ta qator</small></div>";
  }
  function sqlVidjet(w) {
    sanoq++; if (!w.id) { w.id = "sql" + sanoq; }
    var baza = dedent(($("script.baza", w) || {}).textContent || "");
    var asl = dedent(($("script.kod", w) || {}).textContent || "");
    var yechEl = $("script.yechim", w); var yechim = yechEl ? dedent(yechEl.textContent) : null;
    var tekshirSql = w.dataset.tekshir || null;      // DML topshiriqlar uchun: natijaviy holatni tekshiruvchi SELECT
    var tartib = w.hasAttribute("data-tartib") || (yechim && /order\s+by/i.test(yechim));
    vidjetBosh(w, yechim ? "SQL topshiriq" : "SQL", "So‘rovni ishga tushiring");
    var ed = oddiyMuharrir(asl, +w.dataset.rows || 4, boyaSql); w.appendChild(ed.el);
    saqlovchi(w, ed, "sql");
    var bar = el("div", "pe-bar");
    var bRun = el("button", "btn primary sm", "▶ Bajarish"); bRun.type = "button"; bRun.title = "Ctrl+Enter"; bar.appendChild(bRun);
    var bTest = null; if (yechim) { bTest = el("button", "btn sm pe-test", "🧪 Tekshirish"); bTest.type = "button"; bar.appendChild(bTest); }
    var bJad = el("button", "btn sm", "📋 Jadvallar"); bJad.type = "button"; bar.appendChild(bJad);
    var bReset = el("button", "btn sm", "↺ Asl so‘rov"); bReset.type = "button"; bar.appendChild(bReset);
    var bYech = null; if (yechim) { bYech = el("button", "btn sm pe-yech", "💡 Yechimni ko‘rish"); bYech.type = "button"; bar.appendChild(bYech); }
    bar.appendChild(el("span", "py-holat")); w.appendChild(bar);
    var out = el("div", "sql-out"); out.innerHTML = "<p class='pe-ph'>Natija jadvali shu yerda chiqadi…</p>"; w.appendChild(out);
    var jad = el("div", "sql-jad"); jad.hidden = true; w.appendChild(jad);
    var tres = el("div", "pe-tests"); w.appendChild(tres);
    function busy(b) { [bRun, bTest].forEach(function (x) { if (x) { x.disabled = b; } }); }
    function ishlat(sorov) { return sqlYukla().then(function (p) { var f = p.globals.get("_sql_ishlat"); var r = JSON.parse(f(baza, sorov)); f.destroy(); return r; }); }
    function jadvallar(r) { jad.innerHTML = "<b>📋 Bazadagi jadvallar:</b> " + r.jadvallar.map(function (t) { return "<span class='chip'><b>" + esc(t[0]) + "</b> (" + t[1].map(esc).join(", ") + ") · " + t[2] + " qator</span>"; }).join(" "); }
    function run() {
      busy(true); holat(py ? "" : "⏳ SQL muhiti yuklanmoqda (faqat birinchi marta)…");
      ishlat(ed.get()).then(function (r) {
        var h = "";
        if (r.xato) { h += "<div class='pe-hint'><b>⚠ Xato:</b> " + esc(r.xato) + "<br><small>🤖 Maslahat: jadval va ustun nomlarini «📋 Jadvallar» tugmasi bilan tekshiring, vergul va qo‘shtirnoqlarga qarang, har so‘rov oxirida «;» qo‘ying.</small></div>"; }
        if (r.cols) { h += jadvalHtml(r.cols, r.rows); }
        if (!r.cols && !r.xato) { h += "<p class='pe-ph'>" + (r.xabar.length ? esc(r.xabar.join("; ")) : "So‘rov bajarildi (natija jadvali yo‘q).") + "</p>"; }
        out.innerHTML = h; jadvallar(r); holat("");
      }).catch(function (e) { out.textContent = "SQL muhiti yuklanmadi: " + e; holat(""); }).then(function () { busy(false); });
    }
    function solishtir(a, b) {
      if (!a || !b || a.xato || b.xato) { return false; }
      var A = (a.rows || []).map(function (r) { return JSON.stringify(r); }), B = (b.rows || []).map(function (r) { return JSON.stringify(r); });
      if (A.length !== B.length) { return false; }
      if (!tartib) { A.sort(); B.sort(); }
      return A.every(function (x, i) { return x === B[i]; });
    }
    function test() {
      busy(true); tres.innerHTML = ""; holat(py ? "" : "⏳ SQL muhiti yuklanmoqda…");
      sqlYukla().then(function (p) {
        var r1, r2;
        if (tekshirSql) { var f = p.globals.get("_sql_holat"); r1 = JSON.parse(f(baza, ed.get(), tekshirSql)); r2 = JSON.parse(f(baza, yechim, tekshirSql)); f.destroy(); }
        else { var g = p.globals.get("_sql_ishlat"); r1 = JSON.parse(g(baza, ed.get())); r2 = JSON.parse(g(baza, yechim)); g.destroy(); }
        var ok = solishtir(r1, r2);
        tres.innerHTML = "<div class='pe-tsum " + (ok ? "ok" : "no") + "'>" + (ok ? "🎉 To‘g‘ri! Natija kutilgan natija bilan bir xil. +20 XP" : "Hali emas: natija kutilganidan farq qiladi" + (r1.xato ? " (xato: " + esc(r1.xato) + ")" : "") + ". Qatorlar, ustunlar va shartlarni qayta tekshiring.") + "</div>" +
          (ok ? "" : "<details class='pe-t no'><summary>Kutilgan natijani ko‘rish</summary><div>" + jadvalHtml(r2.cols, r2.rows || []) + "</div></details>");
        $(".w-score", w).textContent = ok ? "✓" : "✕";
        if (window.KG) { window.KG.setScore(w.id, ok ? 1 : 0, 1, w.dataset.title || "SQL topshiriq"); }
        holat("");
      }).catch(function (e) { tres.textContent = "SQL muhiti yuklanmadi: " + e; holat(""); }).then(function () { busy(false); });
    }
    bRun.addEventListener("click", run);
    ed.ta.addEventListener("keydown", function (e) { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); run(); } });
    if (bTest) { bTest.addEventListener("click", test); }
    bJad.addEventListener("click", function () { if (jad.hidden && !jad.innerHTML) { ishlat("").then(function (r) { jadvallar(r); jad.hidden = false; }); } else { jad.hidden = !jad.hidden; } });
    bReset.addEventListener("click", function () { if (ed.get() !== asl && !confirm("So‘rovingiz o‘chib, asl so‘rov qaytariladi. Davom etasizmi?")) { return; } ed.set(asl); });
    if (bYech) { bYech.addEventListener("click", function () { if (!confirm("Avval o‘zingiz urinib ko‘rdingizmi?")) { return; } ed.set(yechim); }); }
  }

  /* ================= w-web: HTML/CSS/JS jonli muharrir ================= */
  function webVidjet(w) {
    sanoq++; if (!w.id) { w.id = "web" + sanoq; }
    var qism = { html: $("script.html", w), css: $("script.css", w), js: $("script.js", w) };
    var talabEl = $("script.talablar", w), yechEl = $("script.yechim", w);
    /* yechim-html / yechim-css / yechim-js: har bir tab uchun alohida yechim (JS yechimni <script> ichiga yozib bo‘lmaydi) */
    var yechQ = { html: $("script.yechim-html", w), css: $("script.yechim-css", w), js: $("script.yechim-js", w) };
    var yechBor = !!(yechEl || yechQ.html || yechQ.css || yechQ.js);
    var talablar = null; try { talablar = talabEl ? JSON.parse(talabEl.textContent) : null; } catch (e) { console.error("talablar JSON", e); }
    vidjetBosh(w, talablar ? "Veb topshiriq" : "Veb", "Kodni o‘zgartiring — natija darhol ko‘rinadi");
    var tablar = el("div", "web-tab"), eds = {}, joriyT = null;
    ["html", "css", "js"].forEach(function (t) {
      if (!qism[t] && !(t === "html")) { return; }
      var b = el("button", "btn sm", t.toUpperCase()); b.type = "button"; b.dataset.t = t; tablar.appendChild(b);
      var ed = oddiyMuharrir(dedent(qism[t] ? qism[t].textContent : ""), +w.dataset.rows || 8, t === "html" ? boyaWeb : function (s) { return esc(s) + "\n"; });
      ed.el.hidden = true; eds[t] = ed; saqlovchi(w, ed, "web-" + t);
    });
    w.appendChild(tablar);
    Object.keys(eds).forEach(function (t) { w.appendChild(eds[t].el); });
    function tanla(t) { joriyT = t; Object.keys(eds).forEach(function (k) { eds[k].el.hidden = k !== t; }); $$("button", tablar).forEach(function (b) { b.classList.toggle("primary", b.dataset.t === t); }); }
    $$("button", tablar).forEach(function (b) { b.addEventListener("click", function () { tanla(b.dataset.t); }); });
    tanla("html");
    var bar = el("div", "pe-bar");
    var bTest = null; if (talablar) { bTest = el("button", "btn sm pe-test", "🧪 Tekshirish"); bTest.type = "button"; bar.appendChild(bTest); }
    var bReset = el("button", "btn sm", "↺ Asl kod"); bReset.type = "button"; bar.appendChild(bReset);
    var bYech = null; if (yechBor) { bYech = el("button", "btn sm pe-yech", "💡 Yechimni ko‘rish"); bYech.type = "button"; bar.appendChild(bYech); }
    bar.appendChild(el("span", "py-holat", "↻ natija avtomatik yangilanadi"));
    w.appendChild(bar);
    var fr = document.createElement("iframe"); fr.className = "web-natija"; fr.title = "Natija"; fr.style.height = (+w.dataset.height || 260) + "px";
    w.appendChild(fr);
    var tres = el("div", "pe-tests"); w.appendChild(tres);
    function hujjat() {
      var c = eds.css ? eds.css.get() : "", j = eds.js ? eds.js.get() : "";
      return "<!doctype html><html><head><meta charset='utf-8'><style>body{font-family:system-ui,sans-serif;margin:12px}" + c + "</style></head><body>" + eds.html.get() + (j ? "<script>try{" + j.replace(/<\/script/gi, "<\\/script") + "\n}catch(e){document.body.insertAdjacentHTML('beforeend','<pre style=\"color:#c00\">JS xato: '+e.message+'</pre>')}<\/script>" : "") + "</body></html>";
    }
    var to; function yangila() { clearTimeout(to); to = setTimeout(function () { fr.srcdoc = hujjat(); }, 350); }
    Object.keys(eds).forEach(function (k) { eds[k].ta.addEventListener("input", yangila); });
    fr.srcdoc = hujjat();
    function test() {
      var d = fr.contentDocument; if (!d) { return; }
      var got = 0, html = [];
      talablar.forEach(function (t) {
        var ok = false;
        try { ok = t.sel ? !!d.querySelector(t.sel) && (t.min ? d.querySelectorAll(t.sel).length >= t.min : true) : !!(new Function("document", "window", t.js))(d, fr.contentWindow); } catch (e) { ok = false; }
        if (ok) { got++; }
        html.push("<div class='web-t " + (ok ? "ok" : "no") + "'>" + (ok ? "✓ " : "✕ ") + esc(t.nom) + "</div>");
      });
      tres.innerHTML = "<div class='pe-tsum " + (got === talablar.length ? "ok" : "no") + "'>" + (got === talablar.length ? "🎉 Barcha talablar bajarildi! +" + (talablar.length * 10) + " XP" : "Talablar: " + got + " / " + talablar.length + " bajarildi.") + "</div>" + html.join("");
      $(".w-score", w).textContent = got + " / " + talablar.length;
      if (window.KG) { window.KG.setScore(w.id, got, talablar.length, w.dataset.title || "Veb topshiriq"); }
    }
    if (bTest) { bTest.addEventListener("click", function () { fr.srcdoc = hujjat(); fr.onload = function () { fr.onload = null; setTimeout(test, 300); }; }); }
    bReset.addEventListener("click", function () { if (!confirm("Kodingiz asl holiga qaytariladi. Davom etasizmi?")) { return; } Object.keys(eds).forEach(function (k) { eds[k].set(dedent(qism[k] ? qism[k].textContent : "")); }); yangila(); });
    if (bYech) { bYech.addEventListener("click", function () { if (!confirm("Avval o‘zingiz urinib ko‘rdingizmi?")) { return; }
        if (yechEl) { var y = dedent(yechEl.textContent);
          /* "<!-- JS yorlig‘iga: ... -->" yoki "<!-- To‘g‘ri JS: ... -->" izohidagi JS yechim JS yorlig‘iga ko‘chiriladi */
          var mj = y.match(/<!--\s*(?:JS yorlig‘iga[^\n]*|To‘g‘ri JS:[^\n]*)\n([\s\S]*?)-->/);
          if (mj && eds.js) { eds.js.set(mj[1].replace(/\s+$/, "")); y = y.replace(mj[0], "").trim(); }
          var m = y.match(/<style>([\s\S]*?)<\/style>/i); if (m && eds.css) { eds.css.set(m[1].trim()); y = y.replace(m[0], "").trim(); } eds.html.set(y); }
        ["html", "css", "js"].forEach(function (t) { if (yechQ[t] && eds[t]) { eds[t].set(dedent(yechQ[t].textContent)); } });
        yangila(); }); }
  }
  $$(".w-sql").forEach(sqlVidjet);
  $$(".w-web").forEach(webVidjet);

  $$(".w-py").forEach(pyVidjet);
  $$(".w-trace").forEach(traceVidjet);
  // Python vidjeti ko'rinishga yaqinlashganda Pyodide'ni oldindan yuklab qo'yish
  if ("IntersectionObserver" in window && $(".w-py,.w-trace")) {
    var ioPy = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { ioPy.disconnect(); setTimeout(function () { yukla().catch(function () { }); }, 600); } }, { rootMargin: "400px" });
    $$(".w-py,.w-trace").forEach(function (w) { ioPy.observe(w); });
  }
  window.DA_PY = { yukla: yukla, ishgaTushir: ishgaTushir, boya: boya };
})();
