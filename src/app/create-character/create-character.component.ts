import {Component, Inject} from '@angular/core';
import {
  MAT_DIALOG_DATA,
  MatDialogActions,
  MatDialogClose,
  MatDialogContent,
  MatDialogTitle
} from "@angular/material/dialog";
import {Character} from "../models/character";
import {MatButton} from "@angular/material/button";
import {MatFormField, MatInput, MatLabel, MatPrefix, MatSuffix} from "@angular/material/input";
import {FormsModule, ReactiveFormsModule} from "@angular/forms";
import {MatSelect} from "@angular/material/select";
import {MatOption} from "@angular/material/core";
import {Alignments} from "../models/alignment";
import {ModifierCreationComponent} from "../components/modifier-creation/modifier-creation.component";
import {
  MatAccordion,
  MatExpansionPanel,
  MatExpansionPanelHeader,
  MatExpansionPanelTitle
} from "@angular/material/expansion";
import {Modifier} from "../models/modifier";
import {MatIcon} from "@angular/material/icon";
import {MatCheckbox} from "@angular/material/checkbox";
import {TitleCasePipe} from "@angular/common";
import {SKILLS} from "../models/skill";
import {MatSlideToggle} from "@angular/material/slide-toggle";
import {Dice} from "../models/dice";
import {MaxHealthPipe} from "../pipes/max-health.pipe";
import {MatHint} from "@angular/material/form-field";
import {AbilityModifier} from "../models/inventoryItem";

@Component({
  selector: 'app-create-character',
  imports: [
    MatDialogTitle,
    MatDialogContent,
    MatButton,
    MatDialogActions,
    MatDialogClose,
    MatInput,
    MatLabel,
    MatFormField,
    FormsModule,
    ReactiveFormsModule,
    MatSelect,
    MatOption,
    ModifierCreationComponent,
    MatAccordion,
    MatExpansionPanel,
    MatExpansionPanelTitle,
    MatExpansionPanelHeader,
    MatIcon,
    MatCheckbox,
    MatPrefix,
    TitleCasePipe,
    MatSlideToggle,
    MatHint,
    MatSuffix
  ],
  templateUrl: './create-character.component.html',
  styleUrl: './create-character.component.scss'
})
export class CreateCharacterComponent {
  protected readonly Array = Array;
  char: Omit<Character, 'armor' | 'level' | 'hitDice'> & {
    armor: number | null;
    level?: number;
    hitDice?: Dice;
  };
  alignments: string[] = Alignments;
  editBGModIndex: number = -1;
  dices: number[] = Object.values(Dice).slice(Object.keys(Dice).length / 2, Object.keys(Dice).length) as number[];
  abilityModifiers: string[] = Object.values(AbilityModifier);
  classes: { name: string; hitDice: Dice }[] = [
    {name: 'Artificer', hitDice: Dice.D8},
    {name: 'Barbarian', hitDice: Dice.D12},
    {name: 'Bard', hitDice: Dice.D8},
    {name: 'Cleric', hitDice: Dice.D8},
    {name: 'Druid', hitDice: Dice.D8},
    {name: 'Fighter', hitDice: Dice.D10},
    {name: 'Monk', hitDice: Dice.D8},
    {name: 'Paladin', hitDice: Dice.D10},
    {name: 'Ranger', hitDice: Dice.D10},
    {name: 'Rogue', hitDice: Dice.D8},
    {name: 'Sorcerer', hitDice: Dice.D6},
    {name: 'Warlock', hitDice: Dice.D8},
    {name: 'Wizard', hitDice: Dice.D6}
  ];

  constructor(@Inject(MAT_DIALOG_DATA) public data: Character, private maxHP: MaxHealthPipe) {
    this.char = data ? structuredClone(data) : {
      uuid: '',
      name: '',
      race: '',
      charClass: '',
      health: 0,
      background: {title: '', level: 0},
      speed: 30,
      str: {score: 10},
      dex: {score: 10},
      con: {score: 10},
      int: {score: 10},
      wis: {score: 10},
      cha: {score: 10},
      armor: null,
      skills: structuredClone(SKILLS),
      proficiency: {},
      experience: 0,
      inventory: [],
      equipped: [],
      money: {gold: 0, silver: 0, copper: 0}
    };
  }

  addBackgroundModifier(mod: Modifier) {
    if (this.editBGModIndex === -1) {
      if (!this.char.background?.modifiers?.length) {
        this.char.background.modifiers = [];
      }
      this.char.background.modifiers.push(mod);
    } else {
      this.char.background.modifiers![this.editBGModIndex] = mod;
      this.editBGModIndex = -1;
    }
  }

  removeBackgroundModifier(index: number) {
    this.char.background.modifiers!.splice(index, 1);
  }

  onClassChange(charClass: string): void {
    const selectedClass = this.classes.find(option => option.name === charClass);
    if (selectedClass) {
      this.char.hitDice = selectedClass.hitDice;
    }
  }

  get isCharValid(): boolean {
    const level = this.char.level;
    const abilities = [this.char.str, this.char.dex, this.char.con, this.char.int, this.char.wis, this.char.cha];
    return !!this.char.name?.trim() &&
      !!this.char.race?.trim() &&
      !!this.char.charClass?.trim() &&
      level !== undefined &&
      Number.isInteger(level) &&
      level >= 1 &&
      level <= 20 &&
      Number.isFinite(this.char.hitDice) &&
      Number.isFinite(this.char.experience) &&
      Number.isFinite(this.char.armor) &&
      abilities.every(ability => Number.isFinite(ability?.score));
  }
}
