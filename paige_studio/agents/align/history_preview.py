"""Prepare narrated Remotion preview props from a history story-block plan."""
import argparse
import json
from pathlib import Path

from align import match_script, transcribe


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('plan', type=Path)
    parser.add_argument('public_dir', type=Path)
    parser.add_argument('audio', help='Existing audio path relative to the public directory')
    parser.add_argument('output', type=Path, help='Output JSON for Remotion --props')
    parser.add_argument('--cpu', action='store_true')
    args = parser.parse_args()
    root = args.public_dir.resolve()
    audio = (root / args.audio).resolve()
    if not audio.is_relative_to(root) or not audio.is_file():
        parser.error('Audio must be an existing file inside the public directory.')

    plan = json.loads(args.plan.read_text(encoding='utf-8-sig'))
    script = ' '.join(plan['script']).split()
    if not script:
        parser.error('The plan needs a nonempty script.')

    heard, samples, _ = transcribe(audio, 'large-v3', args.cpu, '')
    if not heard:
        parser.error('Whisper returned no words.')
    # Keep raw words as the cue authority. match_script mutates its input.
    ratio, differences = match_script([word.copy() for word in heard], script)
    audit = {'match': ratio, 'differences': differences, 'heard': heard}
    args.output.parent.mkdir(parents=True, exist_ok=True)
    report = args.output.with_suffix('.audit.json')
    report.write_text(json.dumps(audit, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    props = {'narration': {
        'audio': audio.relative_to(root).as_posix(),
        'seconds': len(samples)/16000,
        'words': [{key: word[key] for key in ('word', 'start', 'end')} for word in heard],
    }}
    args.output.write_text(json.dumps(props, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(f'{len(heard)} words, {ratio:.1%} script match, {len(differences)} differences. Audit: {report}')


if __name__ == '__main__':
    main()
