import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Email inválido"),
  senha: z.string().min(3, "Senha deve ter pelo menos 3 caracteres"),
});

export const utilizadorSchema = z.object({
  nome: z.string().min(3, "Nome deve ter pelo menos 3 caracteres"),
  email: z.string().email("Email inválido"),
  senha: z.string().min(3, "Senha deve ter pelo menos 3 caracteres").optional(),
  telefone: z.string().optional(),
});

export const estudanteSchema = utilizadorSchema.extend({
  matricula: z.string().min(3, "Matrícula deve ter pelo menos 3 caracteres"),
  curso: z.string().min(3, "Curso deve ter pelo menos 3 caracteres"),
});

export const motoristaSchema = utilizadorSchema.extend({
  cartaConducao: z.string().min(3, "Carta de condução deve ter pelo menos 3 caracteres"),
});

export const veiculoSchema = z.object({
  placa: z.string().min(3, "Placa deve ter pelo menos 3 caracteres"),
  marca: z.string().min(2, "Marca deve ter pelo menos 2 caracteres"),
  modelo: z.string().min(2, "Modelo deve ter pelo menos 2 caracteres"),
  ano: z.coerce.number().int().min(2000, "Ano deve ser >= 2000").max(2030, "Ano inválido"),
  capacidade: z.coerce.number().int().min(1, "Capacidade deve ser >= 1"),
});

export const rotaSchema = z.object({
  origem: z.string().min(3, "Origem deve ter pelo menos 3 caracteres"),
  destino: z.string().min(3, "Destino deve ter pelo menos 3 caracteres"),
  provincia: z.string().default("Tete"),
  distanciaKm: z.coerce.number().optional(),
});

export const horarioSchema = z.object({
  horaPartida: z.string().min(1, "Hora de partida é obrigatória"),
  horaChegada: z.string().optional(),
  diaSemana: z.string().min(1, "Dia da semana é obrigatório"),
  rotaId: z.coerce.number().int().positive(),
});

export const viagemSchema = z.object({
  data: z.string().min(1, "Data é obrigatória"),
  rotaId: z.coerce.number().int().positive(),
  horarioId: z.coerce.number().int().positive(),
  veiculoId: z.coerce.number().int().positive(),
  motoristaId: z.coerce.number().int().positive(),
});

export const reservaSchema = z.object({
  viagemId: z.coerce.number().int().positive(),
  assento: z.coerce.number().int().positive(),
});

export const ocorrenciaSchema = z.object({
  descricao: z.string().min(5, "Descrição deve ter pelo menos 5 caracteres"),
  tipo: z.string().min(3, "Tipo deve ter pelo menos 3 caracteres"),
});
