"use server";

import { prisma } from "@/lib/prisma";
import { hashSenha, destruirSessao, autenticar, criarSessao } from "@/lib/auth";
import {
  utilizadorSchema,
  estudanteSchema,
  motoristaSchema,
  veiculoSchema,
  rotaSchema,
  horarioSchema,
  viagemSchema,
  reservaSchema,
  ocorrenciaSchema,
} from "@/lib/schemas";

export async function loginAction(formData: FormData) {
  const email = formData.get("email") as string;
  const senha = formData.get("senha") as string;

  if (!email || !senha) {
    return { sucesso: false, mensagem: "Preencha todos os campos" };
  }

  const utilizador = await autenticar(email, senha);
  if (!utilizador) {
    return { sucesso: false, mensagem: "Email ou senha inválidos" };
  }

  await criarSessao(utilizador);
  return { sucesso: true, perfil: utilizador.perfil };
}

export async function logoutAction() {
  await destruirSessao();
  return { sucesso: true, mensagem: "Sessão terminada" };
}

// ─── Admin: Estudantes ───────────────────────────────────────────

export async function criarEstudanteAction(formData: FormData) {
  try {
    const dados = Object.fromEntries(formData);
    const parsed = estudanteSchema.safeParse(dados);

    if (!parsed.success) {
      const erros = parsed.error.issues.map((i) => i.message).join("; ");
      return { sucesso: false, mensagem: erros };
    }

    if (!dados.senha) {
      return { sucesso: false, mensagem: "Senha é obrigatória" };
    }

    const { nome, email, senha, telefone, matricula, curso } = parsed.data;

    const emailExiste = await prisma.utilizador.findUnique({ where: { email } });
    if (emailExiste) {
      return { sucesso: false, mensagem: "Email já registado" };
    }

    const matriculaExiste = await prisma.estudante.findUnique({ where: { matricula } });
    if (matriculaExiste) {
      return { sucesso: false, mensagem: "Matrícula já registada" };
    }

    const senhaHash = await hashSenha(senha!);

    await prisma.utilizador.create({
      data: {
        nome,
        email,
        senha: senhaHash,
        perfil: "estudante",
        telefone: telefone || null,
        estudante: {
          create: { matricula, curso },
        },
      },
    });

    return { sucesso: true, mensagem: "Estudante criado com sucesso" };
  } catch (error) {
    return { sucesso: false, mensagem: `Erro ao criar estudante: ${error}` };
  }
}

export async function editarEstudanteAction(formData: FormData) {
  try {
    const id = Number(formData.get("id"));
    if (!id) return { sucesso: false, mensagem: "ID do estudante é obrigatório" };

    const dados = Object.fromEntries(formData);
    const parsed = estudanteSchema.safeParse(dados);

    if (!parsed.success) {
      const erros = parsed.error.issues.map((i) => i.message).join("; ");
      return { sucesso: false, mensagem: erros };
    }

    const { nome, email, senha, telefone, matricula, curso } = parsed.data;

    const estudante = await prisma.estudante.findUnique({ where: { id } });
    if (!estudante) {
      return { sucesso: false, mensagem: "Estudante não encontrado" };
    }

    if (email) {
      const conflito = await prisma.utilizador.findFirst({
        where: { email, id: { not: estudante.utilizadorId } },
      });
      if (conflito) return { sucesso: false, mensagem: "Email já em uso por outro utilizador" };
    }

    if (matricula) {
      const conflito = await prisma.estudante.findFirst({
        where: { matricula, id: { not: id } },
      });
      if (conflito) return { sucesso: false, mensagem: "Matrícula já em uso por outro estudante" };
    }

    const updateData: Record<string, unknown> = { nome, email, telefone: telefone || null };
    if (senha) updateData.senha = await hashSenha(senha);

    await prisma.utilizador.update({
      where: { id: estudante.utilizadorId },
      data: updateData,
    });

    await prisma.estudante.update({
      where: { id },
      data: { matricula, curso },
    });

    return { sucesso: true, mensagem: "Estudante actualizado com sucesso" };
  } catch (error) {
    return { sucesso: false, mensagem: `Erro ao editar estudante: ${error}` };
  }
}

export async function desactivarEstudanteAction(formData: FormData) {
  try {
    const id = Number(formData.get("id"));
    if (!id) return { sucesso: false, mensagem: "ID do estudante é obrigatório" };

    await prisma.estudante.update({ where: { id }, data: { activo: false } });
    return { sucesso: true, mensagem: "Estudante desactivado com sucesso" };
  } catch (error) {
    return { sucesso: false, mensagem: `Erro ao desactivar estudante: ${error}` };
  }
}

export async function listarEstudantes() {
  try {
    const estudantes = await prisma.estudante.findMany({
      include: { utilizador: true },
      orderBy: { createdAt: "desc" },
    });
    return { sucesso: true, dados: estudantes };
  } catch (error) {
    return { sucesso: false, mensagem: `Erro ao listar estudantes: ${error}` };
  }
}

// ─── Admin: Motoristas ───────────────────────────────────────────

export async function criarMotoristaAction(formData: FormData) {
  try {
    const dados = Object.fromEntries(formData);
    const parsed = motoristaSchema.safeParse(dados);

    if (!parsed.success) {
      const erros = parsed.error.issues.map((i) => i.message).join("; ");
      return { sucesso: false, mensagem: erros };
    }

    if (!dados.senha) {
      return { sucesso: false, mensagem: "Senha é obrigatória" };
    }

    const { nome, email, senha, telefone, cartaConducao } = parsed.data;

    const emailExiste = await prisma.utilizador.findUnique({ where: { email } });
    if (emailExiste) {
      return { sucesso: false, mensagem: "Email já registado" };
    }

    const cartaExiste = await prisma.motorista.findUnique({ where: { cartaConducao } });
    if (cartaExiste) {
      return { sucesso: false, mensagem: "Carta de condução já registada" };
    }

    const senhaHash = await hashSenha(senha!);

    await prisma.utilizador.create({
      data: {
        nome,
        email,
        senha: senhaHash,
        perfil: "motorista",
        telefone: telefone || null,
        motorista: {
          create: { cartaConducao, telefone: telefone || "" },
        },
      },
    });

    return { sucesso: true, mensagem: "Motorista criado com sucesso" };
  } catch (error) {
    return { sucesso: false, mensagem: `Erro ao criar motorista: ${error}` };
  }
}

export async function editarMotoristaAction(formData: FormData) {
  try {
    const id = Number(formData.get("id"));
    if (!id) return { sucesso: false, mensagem: "ID do motorista é obrigatório" };

    const dados = Object.fromEntries(formData);
    const parsed = motoristaSchema.safeParse(dados);

    if (!parsed.success) {
      const erros = parsed.error.issues.map((i) => i.message).join("; ");
      return { sucesso: false, mensagem: erros };
    }

    const { nome, email, senha, telefone, cartaConducao } = parsed.data;

    const motorista = await prisma.motorista.findUnique({ where: { id } });
    if (!motorista) {
      return { sucesso: false, mensagem: "Motorista não encontrado" };
    }

    if (email) {
      const conflito = await prisma.utilizador.findFirst({
        where: { email, id: { not: motorista.utilizadorId } },
      });
      if (conflito) return { sucesso: false, mensagem: "Email já em uso por outro utilizador" };
    }

    if (cartaConducao) {
      const conflito = await prisma.motorista.findFirst({
        where: { cartaConducao, id: { not: id } },
      });
      if (conflito) return { sucesso: false, mensagem: "Carta de condução já em uso" };
    }

    const updateData: Record<string, unknown> = { nome, email, telefone: telefone || null };
    if (senha) updateData.senha = await hashSenha(senha);

    await prisma.utilizador.update({
      where: { id: motorista.utilizadorId },
      data: updateData,
    });

    await prisma.motorista.update({
      where: { id },
      data: { cartaConducao, telefone: telefone || "" },
    });

    return { sucesso: true, mensagem: "Motorista actualizado com sucesso" };
  } catch (error) {
    return { sucesso: false, mensagem: `Erro ao editar motorista: ${error}` };
  }
}

export async function desactivarMotoristaAction(formData: FormData) {
  try {
    const id = Number(formData.get("id"));
    if (!id) return { sucesso: false, mensagem: "ID do motorista é obrigatório" };

    await prisma.motorista.update({ where: { id }, data: { activo: false } });
    return { sucesso: true, mensagem: "Motorista desactivado com sucesso" };
  } catch (error) {
    return { sucesso: false, mensagem: `Erro ao desactivar motorista: ${error}` };
  }
}

export async function listarMotoristas() {
  try {
    const motoristas = await prisma.motorista.findMany({
      include: { utilizador: true },
      orderBy: { createdAt: "desc" },
    });
    return { sucesso: true, dados: motoristas };
  } catch (error) {
    return { sucesso: false, mensagem: `Erro ao listar motoristas: ${error}` };
  }
}

// ─── Admin: Veiculos ─────────────────────────────────────────────

export async function criarVeiculoAction(formData: FormData) {
  try {
    const dados = Object.fromEntries(formData);
    const parsed = veiculoSchema.safeParse(dados);

    if (!parsed.success) {
      const erros = parsed.error.issues.map((i) => i.message).join("; ");
      return { sucesso: false, mensagem: erros };
    }

    const { placa, marca, modelo, ano, capacidade } = parsed.data;

    const placaExiste = await prisma.veiculo.findUnique({ where: { placa } });
    if (placaExiste) {
      return { sucesso: false, mensagem: "Placa já registada" };
    }

    await prisma.veiculo.create({
      data: { placa, marca, modelo, ano, capacidade },
    });

    return { sucesso: true, mensagem: "Veículo criado com sucesso" };
  } catch (error) {
    return { sucesso: false, mensagem: `Erro ao criar veículo: ${error}` };
  }
}

export async function editarVeiculoAction(formData: FormData) {
  try {
    const id = Number(formData.get("id"));
    if (!id) return { sucesso: false, mensagem: "ID do veículo é obrigatório" };

    const dados = Object.fromEntries(formData);
    const parsed = veiculoSchema.safeParse(dados);

    if (!parsed.success) {
      const erros = parsed.error.issues.map((i) => i.message).join("; ");
      return { sucesso: false, mensagem: erros };
    }

    const { placa, marca, modelo, ano, capacidade } = parsed.data;

    const conflito = await prisma.veiculo.findFirst({
      where: { placa, id: { not: id } },
    });
    if (conflito) return { sucesso: false, mensagem: "Placa já em uso por outro veículo" };

    await prisma.veiculo.update({
      where: { id },
      data: { placa, marca, modelo, ano, capacidade },
    });

    return { sucesso: true, mensagem: "Veículo actualizado com sucesso" };
  } catch (error) {
    return { sucesso: false, mensagem: `Erro ao editar veículo: ${error}` };
  }
}

export async function desactivarVeiculoAction(formData: FormData) {
  try {
    const id = Number(formData.get("id"));
    if (!id) return { sucesso: false, mensagem: "ID do veículo é obrigatório" };

    await prisma.veiculo.update({ where: { id }, data: { activo: false } });
    return { sucesso: true, mensagem: "Veículo desactivado com sucesso" };
  } catch (error) {
    return { sucesso: false, mensagem: `Erro ao desactivar veículo: ${error}` };
  }
}

export async function listarVeiculos() {
  try {
    const veiculos = await prisma.veiculo.findMany({
      orderBy: { createdAt: "desc" },
    });
    return { sucesso: true, dados: veiculos };
  } catch (error) {
    return { sucesso: false, mensagem: `Erro ao listar veículos: ${error}` };
  }
}

// ─── Admin: Rotas ────────────────────────────────────────────────

export async function criarRotaAction(formData: FormData) {
  try {
    const dados = Object.fromEntries(formData);
    const parsed = rotaSchema.safeParse(dados);

    if (!parsed.success) {
      const erros = parsed.error.issues.map((i) => i.message).join("; ");
      return { sucesso: false, mensagem: erros };
    }

    const { origem, destino, provincia, distanciaKm } = parsed.data;

    await prisma.rota.create({
      data: {
        origem,
        destino,
        provincia: provincia || "Tete",
        distanciaKm: distanciaKm || null,
      },
    });

    return { sucesso: true, mensagem: "Rota criada com sucesso" };
  } catch (error) {
    return { sucesso: false, mensagem: `Erro ao criar rota: ${error}` };
  }
}

export async function editarRotaAction(formData: FormData) {
  try {
    const id = Number(formData.get("id"));
    if (!id) return { sucesso: false, mensagem: "ID da rota é obrigatório" };

    const dados = Object.fromEntries(formData);
    const parsed = rotaSchema.safeParse(dados);

    if (!parsed.success) {
      const erros = parsed.error.issues.map((i) => i.message).join("; ");
      return { sucesso: false, mensagem: erros };
    }

    const { origem, destino, provincia, distanciaKm } = parsed.data;

    await prisma.rota.update({
      where: { id },
      data: {
        origem,
        destino,
        provincia: provincia || "Tete",
        distanciaKm: distanciaKm || null,
      },
    });

    return { sucesso: true, mensagem: "Rota actualizada com sucesso" };
  } catch (error) {
    return { sucesso: false, mensagem: `Erro ao editar rota: ${error}` };
  }
}

export async function desactivarRotaAction(formData: FormData) {
  try {
    const id = Number(formData.get("id"));
    if (!id) return { sucesso: false, mensagem: "ID da rota é obrigatório" };

    await prisma.rota.update({ where: { id }, data: { activa: false } });
    return { sucesso: true, mensagem: "Rota desactivada com sucesso" };
  } catch (error) {
    return { sucesso: false, mensagem: `Erro ao desactivar rota: ${error}` };
  }
}

export async function listarRotas() {
  try {
    const rotas = await prisma.rota.findMany({
      orderBy: { createdAt: "desc" },
    });
    return { sucesso: true, dados: rotas };
  } catch (error) {
    return { sucesso: false, mensagem: `Erro ao listar rotas: ${error}` };
  }
}

// ─── Admin: Horarios ─────────────────────────────────────────────

export async function criarHorarioAction(formData: FormData) {
  try {
    const dados = Object.fromEntries(formData);
    const parsed = horarioSchema.safeParse(dados);

    if (!parsed.success) {
      const erros = parsed.error.issues.map((i) => i.message).join("; ");
      return { sucesso: false, mensagem: erros };
    }

    const { horaPartida, horaChegada, diaSemana, rotaId } = parsed.data;

    const rota = await prisma.rota.findUnique({ where: { id: rotaId } });
    if (!rota) return { sucesso: false, mensagem: "Rota não encontrada" };

    await prisma.horario.create({
      data: {
        horaPartida,
        horaChegada: horaChegada || null,
        diaSemana,
        rotaId,
      },
    });

    return { sucesso: true, mensagem: "Horário criado com sucesso" };
  } catch (error) {
    return { sucesso: false, mensagem: `Erro ao criar horário: ${error}` };
  }
}

export async function editarHorarioAction(formData: FormData) {
  try {
    const id = Number(formData.get("id"));
    if (!id) return { sucesso: false, mensagem: "ID do horário é obrigatório" };

    const dados = Object.fromEntries(formData);
    const parsed = horarioSchema.safeParse(dados);

    if (!parsed.success) {
      const erros = parsed.error.issues.map((i) => i.message).join("; ");
      return { sucesso: false, mensagem: erros };
    }

    const { horaPartida, horaChegada, diaSemana, rotaId } = parsed.data;

    await prisma.horario.update({
      where: { id },
      data: {
        horaPartida,
        horaChegada: horaChegada || null,
        diaSemana,
        rotaId,
      },
    });

    return { sucesso: true, mensagem: "Horário actualizado com sucesso" };
  } catch (error) {
    return { sucesso: false, mensagem: `Erro ao editar horário: ${error}` };
  }
}

export async function desactivarHorarioAction(formData: FormData) {
  try {
    const id = Number(formData.get("id"));
    if (!id) return { sucesso: false, mensagem: "ID do horário é obrigatório" };
    await prisma.horario.update({ where: { id }, data: { activo: false } });
    return { sucesso: true, mensagem: "Horário desactivado com sucesso" };
  } catch (error) {
    return { sucesso: false, mensagem: `Erro ao desactivar horário: ${error}` };
  }
}

export async function listarHorarios() {
  try {
    const horarios = await prisma.horario.findMany({
      include: { rota: true },
      orderBy: { createdAt: "desc" },
    });
    return { sucesso: true, dados: horarios };
  } catch (error) {
    return { sucesso: false, mensagem: `Erro ao listar horários: ${error}` };
  }
}

// ─── Admin: Viagens ──────────────────────────────────────────────

export async function criarViagemAction(formData: FormData) {
  try {
    const dados = Object.fromEntries(formData);
    const parsed = viagemSchema.safeParse(dados);

    if (!parsed.success) {
      const erros = parsed.error.issues.map((i) => i.message).join("; ");
      return { sucesso: false, mensagem: erros };
    }

    const { data, rotaId, horarioId, veiculoId, motoristaId } = parsed.data;

    const dataDate = new Date(data);
    if (isNaN(dataDate.getTime())) {
      return { sucesso: false, mensagem: "Data inválida" };
    }

    const veiculo = await prisma.veiculo.findUnique({ where: { id: veiculoId } });
    if (!veiculo) return { sucesso: false, mensagem: "Veículo não encontrado" };
    if (!veiculo.activo) return { sucesso: false, mensagem: "Veículo não está activo" };

    const rota = await prisma.rota.findUnique({ where: { id: rotaId } });
    if (!rota) return { sucesso: false, mensagem: "Rota não encontrada" };

    const horario = await prisma.horario.findUnique({ where: { id: horarioId } });
    if (!horario) return { sucesso: false, mensagem: "Horário não encontrado" };

    const motorista = await prisma.motorista.findUnique({ where: { id: motoristaId } });
    if (!motorista) return { sucesso: false, mensagem: "Motorista não encontrado" };

    await prisma.viagem.create({
      data: {
        data: dataDate,
        rotaId,
        horarioId,
        veiculoId,
        motoristaId,
      },
    });

    return { sucesso: true, mensagem: "Viagem criada com sucesso" };
  } catch (error) {
    return { sucesso: false, mensagem: `Erro ao criar viagem: ${error}` };
  }
}

export async function listarViagens() {
  try {
    const viagens = await prisma.viagem.findMany({
      include: {
        rota: true,
        horario: true,
        veiculo: true,
        motorista: { include: { utilizador: true } },
        reservas: true,
      },
      orderBy: { data: "desc" },
    });
    return { sucesso: true, dados: viagens };
  } catch (error) {
    return { sucesso: false, mensagem: `Erro ao listar viagens: ${error}` };
  }
}

// ─── Admin: Reservas ─────────────────────────────────────────────

export async function listarReservas() {
  try {
    const reservas = await prisma.reserva.findMany({
      include: {
        estudante: { include: { utilizador: true } },
        viagem: {
          include: {
            rota: true,
            horario: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });
    return { sucesso: true, dados: reservas };
  } catch (error) {
    return { sucesso: false, mensagem: `Erro ao listar reservas: ${error}` };
  }
}

// ─── Admin: Relatorios ───────────────────────────────────────────

export async function obterRelatorios() {
  try {
    const totalEstudantes = await prisma.estudante.count();
    const totalMotoristas = await prisma.motorista.count();
    const totalVeiculos = await prisma.veiculo.count();
    const totalRotas = await prisma.rota.count();
    const totalViagens = await prisma.viagem.count();
    const totalReservas = await prisma.reserva.count();

    const viagens = await prisma.viagem.findMany({
      include: {
        rota: true,
        horario: true,
        reservas: true,
      },
    });

    const viagensMaisOcupacao = viagens
      .map((v) => ({
        id: v.id,
        data: v.data,
        rota: v.rota,
        horario: v.horario,
        totalReservas: v.reservas.length,
      }))
      .sort((a, b) => b.totalReservas - a.totalReservas)
      .slice(0, 5);

    const rotasComContagem = await prisma.rota.findMany({
      include: {
        _count: { select: { viagens: true } },
      },
    });

    const rotasMaisUsadas = rotasComContagem
      .map((r) => ({
        id: r.id,
        origem: r.origem,
        destino: r.destino,
        totalViagens: r._count.viagens,
      }))
      .sort((a, b) => b.totalViagens - a.totalViagens)
      .slice(0, 5);

    return {
      sucesso: true,
      dados: {
        totalEstudantes,
        totalMotoristas,
        totalVeiculos,
        totalRotas,
        totalViagens,
        totalReservas,
        viagensMaisOcupacao,
        rotasMaisUsadas,
      },
    };
  } catch (error) {
    return { sucesso: false, mensagem: `Erro ao obter relatórios: ${error}` };
  }
}

// ─── Estudante ───────────────────────────────────────────────────

export async function listarRotasDisponiveis() {
  try {
    const rotas = await prisma.rota.findMany({
      where: { activa: true, provincia: "Tete" },
      orderBy: { origem: "asc" },
    });
    return { sucesso: true, dados: rotas };
  } catch (error) {
    return { sucesso: false, mensagem: `Erro ao listar rotas: ${error}` };
  }
}

export async function listarViagensDisponiveis() {
  try {
    const agora = new Date();
    const viagens = await prisma.viagem.findMany({
      where: { data: { gte: agora } },
      include: {
        rota: true,
        horario: true,
        veiculo: true,
        reservas: { where: { status: "confirmada" } },
      },
      orderBy: { data: "asc" },
    });

    const disponiveis = viagens.filter(
      (v) => v.reservas.length < v.veiculo.capacidade
    );

    return { sucesso: true, dados: disponiveis };
  } catch (error) {
    return { sucesso: false, mensagem: `Erro ao listar viagens disponíveis: ${error}` };
  }
}

export async function listarAssentosDisponiveis(viagemId: number) {
  try {
    const viagem = await prisma.viagem.findUnique({
      where: { id: viagemId },
      include: {
        veiculo: true,
        reservas: { where: { status: "confirmada" } },
      },
    });

    if (!viagem) {
      return { sucesso: false, mensagem: "Viagem não encontrada" };
    }

    const reservados = new Set(viagem.reservas.map((r) => r.assento));
    const assentos: number[] = [];

    for (let i = 1; i <= viagem.veiculo.capacidade; i++) {
      if (!reservados.has(i)) assentos.push(i);
    }

    return { sucesso: true, dados: assentos };
  } catch (error) {
    return { sucesso: false, mensagem: `Erro ao listar assentos: ${error}` };
  }
}

export async function reservarAssentoAction(formData: FormData) {
  try {
    const dados = Object.fromEntries(formData);
    const parsed = reservaSchema.safeParse(dados);

    if (!parsed.success) {
      const erros = parsed.error.issues.map((i) => i.message).join("; ");
      return { sucesso: false, mensagem: erros };
    }

    const { viagemId, assento } = parsed.data;
    const estudanteId = Number(formData.get("estudanteId"));

    if (!estudanteId) {
      return { sucesso: false, mensagem: "ID do estudante é obrigatório" };
    }

    const viagem = await prisma.viagem.findUnique({
      where: { id: viagemId },
      include: { veiculo: true, reservas: { where: { status: "confirmada" } } },
    });

    if (!viagem) return { sucesso: false, mensagem: "Viagem não encontrada" };

    if (assento < 1 || assento > viagem.veiculo.capacidade) {
      return { sucesso: false, mensagem: "Assento inválido" };
    }

    if (viagem.reservas.length >= viagem.veiculo.capacidade) {
      return { sucesso: false, mensagem: "Viagem lotada" };
    }

    const assentoOcupado = viagem.reservas.some((r) => r.assento === assento);
    if (assentoOcupado) {
      return { sucesso: false, mensagem: "Assento já reservado" };
    }

    const existe = await prisma.reserva.findUnique({
      where: { estudanteId_viagemId: { estudanteId, viagemId } },
    });
    if (existe) {
      return { sucesso: false, mensagem: "Já tens uma reserva nesta viagem" };
    }

    await prisma.reserva.create({
      data: { estudanteId, viagemId, assento },
    });

    return { sucesso: true, mensagem: "Reserva confirmada com sucesso" };
  } catch (error) {
    return { sucesso: false, mensagem: `Erro ao reservar assento: ${error}` };
  }
}

export async function cancelarReservaAction(formData: FormData) {
  try {
    const id = Number(formData.get("id"));
    if (!id) return { sucesso: false, mensagem: "ID da reserva é obrigatório" };

    await prisma.reserva.update({
      where: { id },
      data: { status: "cancelada" },
    });

    return { sucesso: true, mensagem: "Reserva cancelada com sucesso" };
  } catch (error) {
    return { sucesso: false, mensagem: `Erro ao cancelar reserva: ${error}` };
  }
}

export async function listarMinhasReservas(estudanteId: number) {
  try {
    const reservas = await prisma.reserva.findMany({
      where: { estudanteId },
      include: {
        viagem: {
          include: {
            rota: true,
            horario: true,
            veiculo: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });
    return { sucesso: true, dados: reservas };
  } catch (error) {
    return { sucesso: false, mensagem: `Erro ao listar reservas: ${error}` };
  }
}

export async function listarMinhasNotificacoes(utilizadorId: number) {
  try {
    const notificacoes = await prisma.notificacao.findMany({
      where: { utilizadorId },
      orderBy: { createdAt: "desc" },
    });
    return { sucesso: true, dados: notificacoes };
  } catch (error) {
    return { sucesso: false, mensagem: `Erro ao listar notificações: ${error}` };
  }
}

// ─── Motorista ───────────────────────────────────────────────────

export async function listarMinhasViagens(motoristaId: number) {
  try {
    const viagens = await prisma.viagem.findMany({
      where: { motoristaId },
      include: {
        rota: true,
        horario: true,
        veiculo: true,
      },
      orderBy: { data: "desc" },
    });
    return { sucesso: true, dados: viagens };
  } catch (error) {
    return { sucesso: false, mensagem: `Erro ao listar viagens: ${error}` };
  }
}

export async function confirmarViagemAction(formData: FormData) {
  try {
    const id = Number(formData.get("id"));
    if (!id) return { sucesso: false, mensagem: "ID da viagem é obrigatório" };

    await prisma.viagem.update({
      where: { id },
      data: { realizada: true },
    });

    return { sucesso: true, mensagem: "Viagem confirmada com sucesso" };
  } catch (error) {
    return { sucesso: false, mensagem: `Erro ao confirmar viagem: ${error}` };
  }
}

export async function registrarOcorrenciaAction(formData: FormData) {
  try {
    const dados = Object.fromEntries(formData);
    const parsed = ocorrenciaSchema.safeParse(dados);

    if (!parsed.success) {
      const erros = parsed.error.issues.map((i) => i.message).join("; ");
      return { sucesso: false, mensagem: erros };
    }

    const { descricao, tipo } = parsed.data;
    const viagemId = Number(formData.get("viagemId"));

    if (!viagemId) {
      return { sucesso: false, mensagem: "ID da viagem é obrigatório" };
    }

    const viagem = await prisma.viagem.findUnique({ where: { id: viagemId } });
    if (!viagem) return { sucesso: false, mensagem: "Viagem não encontrada" };

    await prisma.ocorrencia.create({
      data: { viagemId, descricao, tipo },
    });

    return { sucesso: true, mensagem: "Ocorrência registada com sucesso" };
  } catch (error) {
    return { sucesso: false, mensagem: `Erro ao registrar ocorrência: ${error}` };
  }
}

export async function listarOcorrencias(viagemId: number) {
  try {
    const ocorrencias = await prisma.ocorrencia.findMany({
      where: { viagemId },
      orderBy: { createdAt: "desc" },
    });
    return { sucesso: true, dados: ocorrencias };
  } catch (error) {
    return { sucesso: false, mensagem: `Erro ao listar ocorrências: ${error}` };
  }
}

export async function listarMinhasViagensCompleto(motoristaId: number) {
  try {
    const viagens = await prisma.viagem.findMany({
      where: { motoristaId },
      include: {
        rota: true,
        horario: true,
        veiculo: true,
        reservas: {
          include: {
            estudante: { include: { utilizador: true } },
          },
        },
      },
      orderBy: { data: "desc" },
    });
    return { sucesso: true, dados: viagens };
  } catch (error) {
    return { sucesso: false, mensagem: `Erro ao listar viagens: ${error}` };
  }
}

export async function listarMinhasOcorrencias(motoristaId: number) {
  try {
    const ocorrencias = await prisma.ocorrencia.findMany({
      where: { viagem: { motoristaId } },
      include: { viagem: { include: { rota: true, horario: true } } },
      orderBy: { createdAt: "desc" },
    });
    return { sucesso: true, dados: ocorrencias };
  } catch (error) {
    return { sucesso: false, mensagem: `Erro ao listar ocorrências: ${error}` };
  }
}

// ─── Helpers ─────────────────────────────────────────────────────

export async function obterEstudantePorUtilizadorId(utilizadorId: number) {
  try {
    const estudante = await prisma.estudante.findUnique({
      where: { utilizadorId },
      include: { utilizador: true },
    });
    if (!estudante) return { sucesso: false, mensagem: "Estudante não encontrado" };
    return { sucesso: true, dados: estudante };
  } catch (error) {
    return { sucesso: false, mensagem: `Erro ao buscar estudante: ${error}` };
  }
}

export async function obterMotoristaPorUtilizadorId(utilizadorId: number) {
  try {
    const motorista = await prisma.motorista.findUnique({
      where: { utilizadorId },
      include: { utilizador: true },
    });
    if (!motorista) return { sucesso: false, mensagem: "Motorista não encontrado" };
    return { sucesso: true, dados: motorista };
  } catch (error) {
    return { sucesso: false, mensagem: `Erro ao buscar motorista: ${error}` };
  }
}

export async function obterAdminPorUtilizadorId(utilizadorId: number) {
  try {
    const admin = await prisma.administrador.findUnique({
      where: { utilizadorId },
      include: { utilizador: true },
    });
    if (!admin) return { sucesso: false, mensagem: "Administrador não encontrado" };
    return { sucesso: true, dados: admin };
  } catch (error) {
    return { sucesso: false, mensagem: `Erro ao buscar administrador: ${error}` };
  }
}
