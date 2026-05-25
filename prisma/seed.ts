import { PrismaClient } from "@prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import * as path from "path";
import bcrypt from "bcryptjs";

const dbUrl = process.env.DATABASE_URL || "file:./prisma/dev.db";
const dbPath = dbUrl.replace(/^file:/, "");
const resolvedPath = path.resolve(__dirname, "..", dbPath);
const adapter = new PrismaBetterSqlite3({ url: resolvedPath });
const prisma = new PrismaClient({ adapter });

async function criarUtilizador(
  dados: { nome: string; email: string; senha: string; perfil: string; telefone?: string },
  perfilDados: Record<string, unknown>
) {
  const existente = await prisma.utilizador.findUnique({ where: { email: dados.email } });
  if (existente) return existente;

  const u = await prisma.utilizador.create({ data: dados });

  if (dados.perfil === "estudante") {
    await prisma.estudante.create({
      data: { utilizadorId: u.id, matricula: perfilDados.matricula as string, curso: perfilDados.curso as string },
    });
  } else if (dados.perfil === "motorista") {
    await prisma.motorista.create({
      data: { utilizadorId: u.id, cartaConducao: perfilDados.cartaConducao as string, telefone: perfilDados.telefone as string },
    });
  } else if (dados.perfil === "administrador") {
    await prisma.administrador.create({
      data: { utilizadorId: u.id, cargo: (perfilDados.cargo as string) || "Administrador" },
    });
  }

  return u;
}

async function main() {
  const senhaHash = await bcrypt.hash("123456", 10);

  await criarUtilizador(
    { nome: "Administrador", email: "admin@transporte.tete", senha: senhaHash, perfil: "administrador" },
    { cargo: "Administrador Geral" }
  );

  await criarUtilizador(
    { nome: "Estudante Teste", email: "estudante@transporte.tete", senha: senhaHash, perfil: "estudante" },
    { matricula: "2024001", curso: "Engenharia Informática" }
  );

  await criarUtilizador(
    { nome: "Motorista Teste", email: "motorista@transporte.tete", senha: senhaHash, perfil: "motorista" },
    { cartaConducao: "TET-001", telefone: "820000001" }
  );

  const estudantes = [
    { nome: "Maria Silva", email: "maria@estudante.com", matricula: "2024002", curso: "Contabilidade", telefone: "820000002" },
    { nome: "João Tembe", email: "joao@estudante.com", matricula: "2024003", curso: "Direito", telefone: "820000003" },
    { nome: "Ana Nhampossa", email: "ana@estudante.com", matricula: "2024004", curso: "Medicina", telefone: "820000004" },
    { nome: "Carlos Mabunda", email: "carlos@estudante.com", matricula: "2024005", curso: "Economia", telefone: "820000005" },
  ];
  for (const e of estudantes) {
    await criarUtilizador(
      { nome: e.nome, email: e.email, senha: senhaHash, perfil: "estudante", telefone: e.telefone },
      { matricula: e.matricula, curso: e.curso }
    );
  }

  const motoristas = [
    { nome: "António Bila", email: "antonio@motorista.com", carta: "TET-002", telefone: "830000002" },
    { nome: "Helena Zita", email: "helena@motorista.com", carta: "TET-003", telefone: "830000003" },
  ];
  for (const m of motoristas) {
    await criarUtilizador(
      { nome: m.nome, email: m.email, senha: senhaHash, perfil: "motorista", telefone: m.telefone },
      { cartaConducao: m.carta, telefone: m.telefone }
    );
  }

  const veiculos = [
    { placa: "TET-01-AB", marca: "Toyota", modelo: "Hiace", ano: 2020, capacidade: 15 },
    { placa: "TET-02-CD", marca: "Mitsubishi", modelo: "Rosa", ano: 2021, capacidade: 20 },
    { placa: "TET-03-EF", marca: "Nissan", modelo: "Civilian", ano: 2022, capacidade: 18 },
  ];
  for (const v of veiculos) {
    const existe = await prisma.veiculo.findUnique({ where: { placa: v.placa } });
    if (!existe) await prisma.veiculo.create({ data: v });
  }

  const rotas = [
    { origem: "Cidade de Tete", destino: "ISPT", distanciaKm: 8.5 },
    { origem: "Matundo", destino: "ISPT", distanciaKm: 5.0 },
    { origem: "Chingodzi", destino: "ISPT", distanciaKm: 6.5 },
    { origem: "Moatize", destino: "ISPT", distanciaKm: 12.0 },
  ];
  for (const r of rotas) {
    const existe = await prisma.rota.findFirst({ where: { origem: r.origem, destino: r.destino } });
    if (!existe) await prisma.rota.create({ data: { ...r, provincia: "Tete" } });
  }

  const todasRotas = await prisma.rota.findMany();
  for (const rota of todasRotas) {
    const temHorario = await prisma.horario.findFirst({ where: { rotaId: rota.id } });
    if (!temHorario) {
      await prisma.horario.createMany({
        data: [
          { horaPartida: "07:00", horaChegada: "07:30", diaSemana: "Segunda-Sexta", rotaId: rota.id },
          { horaPartida: "12:00", horaChegada: "12:30", diaSemana: "Segunda-Sexta", rotaId: rota.id },
        ],
      });
    }
  }

  console.log("Seed concluído com sucesso!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
