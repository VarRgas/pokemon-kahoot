import { Question } from '../../domain/entities';

export const mockQuestions: Question[] = [
  {
    id: '1',
    text: 'Qual é o nome do Pokémon inicial de água na região de Kanto?',
    options: ['Charmander', 'Bulbasaur', 'Squirtle', 'Pikachu'],
    correctIndex: 2,
    timeLimit: 20,
  },
  {
    id: '2',
    text: 'Quantas evoluções o Eevee possui no total?',
    options: ['5', '7', '8', '6'],
    correctIndex: 2,
    timeLimit: 15,
  },
  {
    id: '3',
    text: 'Qual é o tipo principal do Pikachu?',
    options: ['Água', 'Fogo', 'Elétrico', 'Normal'],
    correctIndex: 2,
    timeLimit: 15,
  },
  {
    id: '4',
    text: 'Quem é o professor que entrega Pokémon iniciais na região de Kanto?',
    options: ['Professor Elm', 'Professor Oak', 'Professor Birch', 'Professor Sycamore'],
    correctIndex: 1,
    timeLimit: 20,
  },
  {
    id: '5',
    text: 'Qual é o Pokémon lendárioRepresentante da região de Sinnoh?',
    options: ['Rayquaza', 'Dialga', 'Groudon', 'Kyogre'],
    correctIndex: 1,
    timeLimit: 20,
  },
  {
    id: '6',
    text: 'Qual Pokémon é conhecido por dizer "Pika Pika"?',
    options: ['Raichu', 'Pikachu', 'Mareep', 'Magnemite'],
    correctIndex: 1,
    timeLimit: 10,
  },
];
