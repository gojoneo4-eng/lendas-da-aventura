import { useState } from "react";

type Cls = { id: string; nome: string; emoji: string; hp: number; atk: number; def: number; mp: number; skill: string };
const CLASSES: Cls[] = [
  { id: "guerreiro", nome: "Guerreiro", emoji: "🛡️", hp: 60, atk: 9, def: 5, mp: 10, skill: "Golpe Poderoso" },
  { id: "mago", nome: "Mago", emoji: "🔮", hp: 40, atk: 6, def: 2, mp: 30, skill: "Bola de Fogo" },
  { id: "ladino", nome: "Ladino", emoji: "🗡️", hp: 48, atk: 8, def: 3, mp: 18, skill: "Ataque Furtivo" },
];
type Enemy = { nome: string; emoji: string; hp: number; max: number; atk: number; def: number; xp: number; ouro: number; chefe?: boolean };
const ENEMIES = [
  { nome: "Slime", emoji: "🟢", hp: 20, atk: 5, def: 1, xp: 8, ouro: 5 },
  { nome: "Goblin", emoji: "👺", hp: 28, atk: 7, def: 2, xp: 12, ouro: 9 },
  { nome: "Lobo Sombrio", emoji: "🐺", hp: 34, atk: 9, def: 3, xp: 16, ouro: 11 },
  { nome: "Esqueleto", emoji: "💀", hp: 40, atk: 11, def: 4, xp: 22, ouro: 15 },
  { nome: "Orc", emoji: "👹", hp: 55, atk: 13, def: 5, xp: 30, ouro: 22 },
];
const BOSS = { nome: "Dragão Ancião", emoji: "🐉", hp: 220, atk: 20, def: 8, xp: 500, ouro: 500, chefe: true };

type Hero = { cls: Cls; nome: string; nivel: number; xp: number; hp: number; maxHp: number; mp: number; maxMp: number; atk: number; def: number; ouro: number; pocoes: number; eter: number };
const rnd = (a: number, b: number) => Math.floor(Math.random() * (b - a + 1)) + a;
const xpNext = (n: number) => n * 25;

export function RpgGame() {
  const [hero, setHero] = useState<Hero | null>(null);
  const [nome, setNome] = useState("");
  const [tela, setTela] = useState<"cidade" | "batalha" | "loja" | "fim" | "vitoria">("cidade");
  const [inimigo, setInimigo] = useState<Enemy | null>(null);
  const [log, setLog] = useState<string[]>([]);
  const [defendendo, setDefendendo] = useState(false);
  const add = (...m: string[]) => setLog((l) => [...m.reverse(), ...l].slice(0, 30));

  if (!hero) {
    return (
      <Shell>
        <h1 className="text-center font-display text-5xl text-primary">Crônicas de Eldoria</h1>
        <p className="mt-2 text-center text-muted-foreground">Um dragão ameaça o reino. Escolha seu herói.</p>
        <input value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Nome do herói" aria-label="Nome do herói"
          className="mx-auto mt-6 block w-64 rounded-md border border-input bg-card px-3 py-2 text-center" />
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {CLASSES.map((c) => (
            <button key={c.id} onClick={() => {
              setHero({ cls: c, nome: nome.trim() || c.nome, nivel: 1, xp: 0, hp: c.hp, maxHp: c.hp, mp: c.mp, maxMp: c.mp, atk: c.atk, def: c.def, ouro: 20, pocoes: 2, eter: 1 });
              setLog([`Bem-vindo a Eldoria! Derrote monstros, fique forte e enfrente o ${BOSS.nome}.`]);
            }} className="rounded-lg border-2 border-border bg-card p-5 text-left transition hover:border-primary">
              <div className="text-4xl">{c.emoji}</div>
              <div className="mt-2 font-display text-2xl">{c.nome}</div>
              <div className="mt-1 text-sm text-muted-foreground">❤️ {c.hp} · ✨ {c.mp} · ⚔️ {c.atk} · 🛡️ {c.def}</div>
              <div className="mt-1 text-sm text-accent">Habilidade: {c.skill}</div>
            </button>
          ))}
        </div>
      </Shell>
    );
  }

  const ganhar = (h: Hero, e: Enemy) => {
    let n = { ...h, xp: h.xp + e.xp, ouro: h.ouro + e.ouro };
    const msgs = [`Você derrotou ${e.nome}! +${e.xp} XP, +${e.ouro} ouro.`];
    while (n.xp >= xpNext(n.nivel)) {
      n = { ...n, xp: n.xp - xpNext(n.nivel), nivel: n.nivel + 1, maxHp: n.maxHp + 10, maxMp: n.maxMp + 4, atk: n.atk + 2, def: n.def + 1 };
      n.hp = n.maxHp; n.mp = n.maxMp;
      msgs.push(`⭐ Subiu para o nível ${n.nivel}! Atributos aumentaram.`);
    }
    setHero(n); add(...msgs); setInimigo(null);
    setTela(e.chefe ? "vitoria" : "cidade");
  };

  const turnoInimigo = (h: Hero, e: Enemy, def: boolean) => {
    const dano = Math.max(1, rnd(e.atk - 2, e.atk + 2) - h.def - (def ? h.def + 3 : 0));
    const hp = Math.max(0, h.hp - dano);
    add(`${e.emoji} ${e.nome} ataca: -${dano} HP${def ? " (defendido)" : ""}.`);
    setHero({ ...h, hp });
    if (hp <= 0) { add("☠️ Você caiu em batalha..."); setTela("fim"); }
  };

  const acao = (tipo: "atacar" | "skill" | "defender" | "pocao" | "fugir") => {
    if (!inimigo) return;
    let h = { ...hero }; let e = { ...inimigo }; const msgs: string[] = [];
    if (tipo === "atacar" || tipo === "skill") {
      if (tipo === "skill" && h.mp < 8) { add("Mana insuficiente!"); return; }
      const crit = Math.random() < (h.cls.id === "ladino" ? 0.3 : 0.12);
      let dano = rnd(h.atk - 2, h.atk + 3) - e.def;
      if (tipo === "skill") { h.mp -= 8; dano = Math.floor(dano * (h.cls.id === "mago" ? 2.4 : 1.9)) + 3; }
      if (crit) dano *= 2;
      dano = Math.max(1, dano);
      e.hp = Math.max(0, e.hp - dano);
      msgs.push(`${tipo === "skill" ? `✨ ${h.cls.skill}` : "⚔️ Ataque"}: ${dano} de dano${crit ? " (CRÍTICO!)" : ""}.`);
    } else if (tipo === "pocao") {
      if (h.pocoes < 1) { add("Sem poções!"); return; }
      const cura = Math.min(h.maxHp - h.hp, 30 + h.nivel * 3); h.hp += cura; h.pocoes--;
      msgs.push(`🧪 Você bebe uma poção: +${cura} HP.`);
    } else if (tipo === "fugir") {
      if (!e.chefe && Math.random() < 0.6) { add("🏃 Você fugiu!"); setInimigo(null); setTela("cidade"); return; }
      msgs.push("Não conseguiu fugir!");
    } else msgs.push("🛡️ Você se defende.");
    add(...msgs);
    setInimigo(e);
    if (e.hp <= 0) { ganhar(h, e); return; }
    setDefendendo(false);
    turnoInimigo(h, e, tipo === "defender");
  };

  const explorar = (chefe = false) => {
    const max = Math.min(ENEMIES.length - 1, Math.floor(hero.nivel / 2) + 1);
    const base = chefe ? BOSS : ENEMIES[rnd(0, max)] ?? ENEMIES[0]!;
    const esc = chefe ? 1 : 1 + (hero.nivel - 1) * 0.1;
    const hp = Math.round(base.hp * esc);
    setInimigo({ ...base, hp, max: hp, atk: Math.round(base.atk * esc) });
    setTela("batalha"); setDefendendo(false);
    add(`${base.emoji} Um ${base.nome} aparece!`);
  };

  const comprar = (item: "pocao" | "eter" | "espada" | "armadura", preco: number) => {
    if (hero.ouro < preco) { add("Ouro insuficiente."); return; }
    const h = { ...hero, ouro: hero.ouro - preco };
    if (item === "pocao") h.pocoes++;
    if (item === "eter") h.eter++;
    if (item === "espada") h.atk += 3;
    if (item === "armadura") h.def += 2;
    setHero(h); add(`Compra feita: ${item}.`);
  };

  return (
    <Shell>
      <div className="grid gap-4 md:grid-cols-[280px_minmax(0,1fr)]">
        <aside className="rounded-lg border-2 border-border bg-card p-4">
          <div className="text-4xl">{hero.cls.emoji}</div>
          <div className="font-display text-2xl">{hero.nome}</div>
          <div className="text-sm text-muted-foreground">{hero.cls.nome} · Nível {hero.nivel}</div>
          <Bar label="HP" v={hero.hp} m={hero.maxHp} cor="bg-destructive" />
          <Bar label="MP" v={hero.mp} m={hero.maxMp} cor="bg-chart-2" />
          <Bar label="XP" v={hero.xp} m={xpNext(hero.nivel)} cor="bg-primary" />
          <div className="mt-3 grid grid-cols-2 gap-1 text-sm">
            <span>⚔️ Ataque {hero.atk}</span><span>🛡️ Defesa {hero.def}</span>
            <span>💰 {hero.ouro} ouro</span><span>🧪 {hero.pocoes} poções</span><span>💧 {hero.eter} éter</span>
          </div>
        </aside>
        <main className="rounded-lg border-2 border-border bg-card p-4">
          {tela === "cidade" && (
            <div>
              <h2 className="font-display text-3xl text-primary">🏰 Vila de Eldoria</h2>
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                <Btn onClick={() => explorar()}>🌲 Explorar a floresta</Btn>
                <Btn onClick={() => setTela("loja")}>🛒 Visitar a loja</Btn>
                <Btn onClick={() => { if (hero.ouro < 10) return add("A estalagem custa 10 ouro."); setHero({ ...hero, ouro: hero.ouro - 10, hp: hero.maxHp, mp: hero.maxMp }); add("🛏️ Você descansou na estalagem. HP e MP restaurados."); }}>🛏️ Estalagem (10 ouro)</Btn>
                <Btn onClick={() => { if (hero.eter < 1) return add("Sem éter!"); setHero({ ...hero, eter: hero.eter - 1, mp: hero.maxMp }); add("💧 Mana restaurada."); }}>💧 Usar éter</Btn>
                <Btn onClick={() => explorar(true)} disabled={hero.nivel < 6} variant="boss">🐉 Covil do Dragão {hero.nivel < 6 ? "(nível 6)" : ""}</Btn>
              </div>
            </div>
          )}
          {tela === "loja" && (
            <div>
              <h2 className="font-display text-3xl text-primary">🛒 Loja do Ferreiro</h2>
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                <Btn onClick={() => comprar("pocao", 15)}>🧪 Poção de vida — 15</Btn>
                <Btn onClick={() => comprar("eter", 20)}>💧 Éter — 20</Btn>
                <Btn onClick={() => comprar("espada", 60)}>🗡️ Afiar arma (+3 ATK) — 60</Btn>
                <Btn onClick={() => comprar("armadura", 50)}>🛡️ Reforçar armadura (+2 DEF) — 50</Btn>
                <Btn onClick={() => setTela("cidade")}>↩️ Voltar</Btn>
              </div>
            </div>
          )}
          {tela === "batalha" && inimigo && (
            <div>
              <div className="text-center">
                <div className={`${inimigo.chefe ? "text-8xl" : "text-7xl"} animate-bounce`}>{inimigo.emoji}</div>
                <div className="font-display text-3xl">{inimigo.nome}</div>
                <div className="mx-auto max-w-xs"><Bar label="HP" v={inimigo.hp} m={inimigo.max} cor="bg-destructive" /></div>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-5">
                <Btn onClick={() => acao("atacar")}>⚔️ Atacar</Btn>
                <Btn onClick={() => acao("skill")} disabled={hero.mp < 8}>✨ {hero.cls.skill}</Btn>
                <Btn onClick={() => { setDefendendo(true); acao("defender"); }} disabled={defendendo}>🛡️ Defender</Btn>
                <Btn onClick={() => acao("pocao")} disabled={hero.pocoes < 1}>🧪 Poção</Btn>
                <Btn onClick={() => acao("fugir")}>🏃 Fugir</Btn>
              </div>
            </div>
          )}
          {(tela === "fim" || tela === "vitoria") && (
            <div className="text-center">
              <h2 className="font-display text-5xl text-primary">{tela === "fim" ? "Fim de jogo" : "🏆 Vitória! O reino está salvo!"}</h2>
              <div className="mt-4"><Btn onClick={() => { setHero(null); setTela("cidade"); setLog([]); }}>Jogar novamente</Btn></div>
            </div>
          )}
          <div className="mt-6 h-56 overflow-y-auto rounded-md bg-muted p-3 text-sm">
            {log.map((l, i) => <p key={i} className={i === 0 ? "text-foreground" : "text-muted-foreground"}>{l}</p>)}
          </div>
        </main>
      </div>
    </Shell>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-background px-4 py-10 text-foreground"><div className="mx-auto max-w-5xl">{children}</div></div>;
}
function Bar({ label, v, m, cor }: { label: string; v: number; m: number; cor: string }) {
  return (
    <div className="mt-2">
      <div className="flex justify-between text-xs"><span>{label}</span><span>{v}/{m}</span></div>
      <div className="h-3 overflow-hidden rounded-full bg-muted"><div className={`h-full ${cor} transition-all`} style={{ width: `${Math.max(0, Math.min(100, (v / m) * 100))}%` }} /></div>
    </div>
  );
}
function Btn({ children, onClick, disabled, variant }: { children: React.ReactNode; onClick: () => void; disabled?: boolean; variant?: "boss" }) {
  return (
    <button onClick={onClick} disabled={disabled}
      className={`rounded-md border-2 px-3 py-2 font-medium transition disabled:opacity-40 ${variant === "boss" ? "border-destructive bg-destructive/20 hover:bg-destructive/40" : "border-border bg-secondary hover:border-primary hover:bg-accent/20"}`}>
      {children}
    </button>
  );
}
