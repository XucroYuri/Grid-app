import { ProductionScript } from '../types';

const clean = (value: unknown): string => {
  return typeof value === 'string' ? value.trim() : '';
};

const pushText = (lines: string[], value: unknown) => {
  const text = clean(value);
  if (text) lines.push(text);
};

const pushBlank = (lines: string[]) => {
  if (lines.length > 0 && lines[lines.length - 1] !== '') lines.push('');
};

const cleanList = (value: unknown): string[] => {
  if (Array.isArray(value)) return value.map(clean).filter(Boolean);
  const text = clean(value);
  return text ? [text] : [];
};

const pushMetadata = (lines: string[], label: string, value: unknown) => {
  const values = cleanList(value);
  if (values.length > 0) lines.push(`[${label}: ${values.join(', ')}]`);
};

export const serializeProductionScriptForStoryboard = (l0: ProductionScript): string => {
  const lines: string[] = [];
  const title = clean(l0?.Screenplay?.Metadata?.Title);

  if (title) {
    lines.push(`TITLE: ${title}`);
    pushBlank(lines);
  }

  for (const item of l0?.Screenplay?.ScriptSequence || []) {
    if (item?.Scene) {
      const heading = item.Scene.SceneHeading || {};
      const location = clean(heading.Location) || 'UNKNOWN LOCATION';
      const time = clean(heading.Time);
      lines.push(time ? `${location} - ${time}` : location);

      for (const content of item.Scene.SceneContent || []) {
        if (content?.Action) {
          const action = typeof content.Action === 'string' ? content.Action : content.Action.Text;
          pushText(lines, action);
          if (typeof content.Action !== 'string') {
            pushMetadata(lines, 'Props', content.Action.Props);
            pushMetadata(lines, 'VFX', content.Action.VFX);
            pushMetadata(lines, 'Camera', content.Action.Camera);
          }
          continue;
        }

        if (content?.Dialogue) {
          pushBlank(lines);
          const character = clean(content.Dialogue.Character);
          const extension = clean(content.Dialogue.Extension);
          pushText(lines, extension ? `${character} (${extension})` : character);
          const parenthetical = clean(content.Dialogue.Parenthetical);
          if (parenthetical) lines.push(`(${parenthetical})`);
          pushText(lines, content.Dialogue.Speech);
          continue;
        }

        if (content?.SoundEffect) {
          const description = clean(content.SoundEffect.Description);
          if (description) lines.push(`SFX: ${description}`);
          pushMetadata(lines, 'Source', content.SoundEffect.Source);
          continue;
        }

        if (content?.VisualEffect) {
          const description = clean(content.VisualEffect.Description);
          if (description) lines.push(`VFX: ${description}`);
          pushMetadata(lines, 'TechSpec', content.VisualEffect.TechSpec);
          continue;
        }

        if (content?.Transition) {
          pushBlank(lines);
          pushText(lines, content.Transition);
        }
      }

      pushBlank(lines);
      continue;
    }

    if (item?.Transition) {
      pushText(lines, item.Transition);
      pushBlank(lines);
    }
  }

  while (lines[lines.length - 1] === '') lines.pop();
  return lines.join('\n');
};
