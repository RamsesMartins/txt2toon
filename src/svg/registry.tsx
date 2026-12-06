import React from "react";
import { Sol, Lua, Nuvem, Mar, Chao, Montanha, Ilha, Rochedo, Pedra, Redemoinho, Clarao } from "./ceu";
import { Muralha, Caverna, Palmeira, Palacio } from "./lugares";
import { Urso, Soldado, Menino, Tenda, Cerca, Cao, Mosteiro, Cartao } from "./urso";
import { Colinas, Bosque, Vila, Passaros, Bruma, Reflexo, Grama } from "./cenario";
import { Gabriel, Helena, Casa, Sala, Porta, Relogio, Lencol, Boneca, Escrivaninha, Cama, Brinquedos, Celular, Carro, Estrada, Lapide, Lanterna } from "./terror";
import { Sarcofago } from "./antiguidade";
import { Manuscrito, Glifos, Planta, Vela, Lupa, Pena, Estante } from "./manuscrito";
import { Radiotelescopio, Impressao, Ondas, Sinal, Galaxia, Cronometro } from "./espaco";
import { Sabio, Pesquisadora, Monge, Mercador } from "./personagens";
import { Heroi, Ciclope, Sereia, Cila, Cavalo, Navio, Penelope } from "./seres";

export type AssetProps = { t: number; ctx: any; [k: string]: any };

/** Catálogo de assets — a IA (e o roteiro) referenciam por estes nomes. */
export const REGISTRY: Record<string, React.FC<AssetProps>> = {
  sol: Sol, lua: Lua, nuvem: Nuvem, mar: Mar, chao: Chao, montanha: Montanha, ilha: Ilha,
  rochedo: Rochedo, pedra: Pedra, redemoinho: Redemoinho, clarao: Clarao,
  muralha: Muralha, caverna: Caverna, palmeira: Palmeira, palacio: Palacio,
  heroi: Heroi, ciclope: Ciclope, sereia: Sereia, cila: Cila, cavalo: Cavalo, navio: Navio, penelope: Penelope,
  colinas: Colinas, bosque: Bosque, vila: Vila, passaros: Passaros, bruma: Bruma, reflexo: Reflexo, grama: Grama,
  gabriel: Gabriel, helena: Helena, casa: Casa, sala: Sala, porta: Porta, relogio: Relogio, lencol: Lencol, boneca: Boneca, escrivaninha: Escrivaninha, cama: Cama, brinquedos: Brinquedos, celular: Celular, carro: Carro, estrada: Estrada, lapide: Lapide, lanterna: Lanterna,
  urso: Urso, soldado: Soldado, menino: Menino, tenda: Tenda, cerca: Cerca, cao: Cao, mosteiro: Mosteiro, cartao: Cartao,
  sarcofago: Sarcofago,
  radiotelescopio: Radiotelescopio, impressao: Impressao, ondas: Ondas, sinal: Sinal, cronometro: Cronometro, galaxia: Galaxia,
  sabio: Sabio, pesquisadora: Pesquisadora, monge: Monge, mercador: Mercador,
  manuscrito: Manuscrito, glifos: Glifos, planta: Planta, vela: Vela, lupa: Lupa, pena: Pena, estante: Estante,
};

/**
 * ATORES: personagens/objetos de destaque. Recebem sombra de contato suave automática (largura em px em scale 1)
 * e devem ter o MAIOR contraste da cena; o cenário fica mais suave. `props.sombra` sobrescreve (0 desliga).
 */
export const ATORES: Record<string, number> = {
  heroi: 80, ciclope: 170, sereia: 60, cila: 190, cavalo: 190, navio: 230, penelope: 190,
  urso: 120, gabriel: 70, helena: 50, carro: 200, boneca: 50, soldado: 80, menino: 60, cao: 85, sarcofago: 230, manuscrito: 240, vela: 40, sabio: 90, pesquisadora: 70, monge: 90, mercador: 90,
};
