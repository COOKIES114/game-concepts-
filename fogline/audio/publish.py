"""Update the inlined training sound from the editable sources and existing bank."""
import argparse
from pathlib import Path
HERE = Path(__file__).resolve().parent
STAMP = '// field audio / '


def part(text, start, end):
    start, end = STAMP+start+'\n', '\n'+STAMP+end
    if text.count(start) != 1 or text.count(end) != 1:
        raise ValueError('Missing or duplicate sound boundary: '+start.strip())
    i = text.index(start)+len(start)
    return text[i:text.index(end, i)]


def assemble(bank):
    if not bank.startswith('const fieldBank={') or not bank.endswith('};'):
        raise ValueError('Invalid sound bank')
    stage, lab = [(HERE / file).read_text(encoding='utf-8').rstrip() for file in ('stage.js','training.js')]
    module = '\n'.join([STAMP+'begin', bank, STAMP+'stage', stage, STAMP+'training', lab, STAMP+'end'])
    if '</script' in module.lower():
        raise ValueError('Unsafe script terminator')
    return module


def shared(text):
    embedded = assemble(part(text, 'begin', 'stage'))
    if embedded not in text:
        raise ValueError('Stale game sound. Run python audio/publish.py before building.')
    return part(text, 'begin', 'training')


if __name__ == '__main__':
    cli = argparse.ArgumentParser()
    cli.add_argument('--bank', type=Path, help='Optional result from bake.py')
    args = cli.parse_args()
    page = HERE.parent.parent/'index.html'
    text = page.read_text(encoding='utf-8')
    previous = part(text, 'begin', 'end')
    bank = args.bank.read_text(encoding='utf-8').strip() if args.bank else part(text, 'begin', 'stage')
    updated = text.replace(STAMP+'begin\n'+previous+'\n'+STAMP+'end', assemble(bank))
    shared(updated)
    if updated != text:
        page.write_bytes(updated.encode('utf-8'))
