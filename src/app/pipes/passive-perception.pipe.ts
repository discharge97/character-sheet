import {Pipe, PipeTransform} from '@angular/core';
import {Character} from "../models/character";
import {SkillName} from "../models/skill";
import {ProficiencyPipe} from "./proficiency.pipe";
import {AbilityScoreModifierPipe} from "./ability-score-modifier.pipe";

@Pipe({
  standalone: true,
  name: 'passivePerception'
})
export class PassivePerceptionPipe implements PipeTransform {
  constructor(private prof: ProficiencyPipe, private mod: AbilityScoreModifierPipe) {
  }

  transform(char: Character | undefined): number {
    const skill = char?.skills.find(s => s.name === SkillName.Perception);
    const abilityModifier = skill?.ability ? +this.mod.transform(char?.[skill.ability]) : 0;
    const proficiencyBonus = skill?.proficiency
      ? this.prof.transform(char) * (skill.expertise ? 2 : 1)
      : 0;
    return 10 + abilityModifier + proficiencyBonus;
  }

}
