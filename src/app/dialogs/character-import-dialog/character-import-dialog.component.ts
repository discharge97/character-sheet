import {Component} from '@angular/core';
import {
  MatDialogActions,
  MatDialogClose,
  MatDialogContent,
  MatDialogRef,
  MatDialogTitle
} from "@angular/material/dialog";
import {MatRadioButton, MatRadioGroup} from "@angular/material/radio";
import {MatButton} from "@angular/material/button";
import {FormsModule} from "@angular/forms";
import {MatFormField, MatInput, MatLabel} from "@angular/material/input";
import {Character} from "../../models/character";
import {MatSnackBar} from "@angular/material/snack-bar";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function isModifierList(value: unknown): boolean {
  return Array.isArray(value) && value.every(modifier =>
    isRecord(modifier) && typeof modifier['type'] === 'string'
  );
}

function isCharacterImport(value: unknown): value is Character {
  if (!isRecord(value)) return false;
  const abilities = ['str', 'dex', 'con', 'int', 'wis', 'cha'];
  const isAbility = (ability: unknown) => isRecord(ability) && isFiniteNumber(ability['score']);
  const isItem = (item: unknown) => isRecord(item) &&
    typeof item['uuid'] === 'string' &&
    typeof item['name'] === 'string' &&
    (item['modifiers'] === undefined || isModifierList(item['modifiers']));
  const isSkill = (skill: unknown) => isRecord(skill) &&
    typeof skill['name'] === 'string' &&
    typeof skill['ability'] === 'string';
  const isGroup = (group: unknown) => isRecord(group) &&
    isFiniteNumber(group['level']) &&
    typeof group['title'] === 'string' &&
    (group['modifiers'] === undefined || isModifierList(group['modifiers']));
  const hasModifiers = (group: unknown) => isRecord(group) &&
    (group['modifiers'] === undefined || isModifierList(group['modifiers']));
  const isSpell = (spell: unknown) => isRecord(spell) &&
    typeof spell['uuid'] === 'string' &&
    typeof spell['name'] === 'string' &&
    isFiniteNumber(spell['level']) &&
    typeof spell['castTime'] === 'string' &&
    typeof spell['range'] === 'string';
  const isControl = (control: unknown) => isRecord(control) &&
    typeof control['uuid'] === 'string' &&
    typeof control['title'] === 'string' &&
    (control['type'] === 'options' || control['type'] === 'counter') &&
    Array.isArray(control['options']) &&
    control['options'].every(option => isRecord(option) &&
      typeof option['name'] === 'string' &&
      typeof option['value'] === 'boolean'
    ) &&
    (control['counter'] === undefined ||
      (isRecord(control['counter']) &&
        (control['counter']['value'] === undefined || isFiniteNumber(control['counter']['value'])) &&
        isFiniteNumber(control['counter']['min']) &&
        isFiniteNumber(control['counter']['max'])));
  const isDeathSave = (deathSave: unknown) => isRecord(deathSave) &&
    Array.isArray(deathSave['success']) &&
    deathSave['success'].length === 3 &&
    deathSave['success'].every(value => value === undefined || value === null || typeof value === 'boolean') &&
    Array.isArray(deathSave['failure']) &&
    deathSave['failure'].length === 3 &&
    deathSave['failure'].every(value => value === undefined || value === null || typeof value === 'boolean');

  const money = value['money'];
  return typeof value['name'] === 'string' &&
    typeof value['race'] === 'string' &&
    typeof value['charClass'] === 'string' &&
    isFiniteNumber(value['level']) &&
    isFiniteNumber(value['experience']) &&
    isFiniteNumber(value['armor']) &&
    isFiniteNumber(value['health']) &&
    isFiniteNumber(value['speed']) &&
    isFiniteNumber(value['hitDice']) &&
    abilities.every(ability => isAbility(value[ability])) &&
    isRecord(value['background']) &&
    hasModifiers(value['background']) &&
    Array.isArray(value['inventory']) &&
    value['inventory'].every(isItem) &&
    Array.isArray(value['equipped']) &&
    value['equipped'].every(isItem) &&
    Array.isArray(value['skills']) &&
    value['skills'].every(isSkill) &&
    isRecord(money) &&
    ['gold', 'silver', 'copper'].every(coin =>
      money[coin] === undefined || isFiniteNumber(money[coin])
    ) &&
    (value['classFeatures'] === undefined ||
      (Array.isArray(value['classFeatures']) && value['classFeatures'].every(isGroup))) &&
    (value['buffs'] === undefined ||
      (Array.isArray(value['buffs']) && value['buffs'].every(isGroup))) &&
    (value['spells'] === undefined ||
      (Array.isArray(value['spells']) && value['spells'].every(isSpell))) &&
    (value['controls'] === undefined ||
      (Array.isArray(value['controls']) && value['controls'].every(isControl))) &&
    (value['deathSave'] === undefined || isDeathSave(value['deathSave'])) &&
    (value['journal'] === undefined ||
      (Array.isArray(value['journal']) && value['journal'].every(note =>
        isRecord(note) &&
        typeof note['title'] === 'string' &&
        typeof note['description'] === 'string' &&
        !Number.isNaN(new Date(String(note['date'])).getTime())
      )));
}

@Component({
  imports: [
    MatDialogTitle,
    MatDialogContent,
    MatRadioGroup,
    MatRadioButton,
    MatButton,
    MatDialogActions,
    MatDialogClose,
    FormsModule,
    MatFormField,
    MatInput,
    MatLabel
  ],
  selector: 'app-character-import-dialog',
  styleUrl: './character-import-dialog.component.scss',
  templateUrl: './character-import-dialog.component.html'
})
export class CharacterImportDialogComponent {
  char?: Character;
  type: 'file' | 'clipboard' = 'file';

  constructor(private dialogRef: MatDialogRef<CharacterImportDialogComponent>, private snackBar: MatSnackBar) {
  }

  saveChar() {
    if (!this.char) return;
    this.dialogRef.close(this.char);
  }

  async fileChanged(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    try {
      this.setImportedCharacter(JSON.parse(await file.text()));
    } catch (error) {
      this.char = undefined;
      console.error("Unable to read character file:", error);
      this.snackBar.open("Unable to read character file. Check that it contains valid JSON.", "OK");
    }
  }

  charFromClipboard(json: string) {
    try {
      this.setImportedCharacter(JSON.parse(json));
    } catch (error) {
      this.char = undefined;
      console.error("Unable to parse character clipboard data:", error);
      this.snackBar.open("Unable to read character data. Check that it contains valid JSON.", "OK");
    }
  }

  private setImportedCharacter(value: unknown): void {
    if (!isCharacterImport(value)) {
      this.char = undefined;
      this.snackBar.open("Invalid character data. Select a valid character sheet export.", "OK");
      return;
    }
    this.char = value;
  }
}
