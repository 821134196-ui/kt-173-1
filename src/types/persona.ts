export type PersonaId = string;

export interface Persona {
  id: PersonaId;
  name: string;
  avatar?: string;
  age?: string;
  occupation?: string;
  description: string;
  goals: string[];
  frustrations: string[];
  color: string;
}
