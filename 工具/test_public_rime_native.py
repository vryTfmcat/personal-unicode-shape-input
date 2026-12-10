"""Compile and query the public ZIP in a disposable Rime user directory."""
import argparse
import ctypes as ct
import json
from pathlib import Path
import tempfile
import zipfile


class Traits(ct.Structure):
    _fields_ = [("data_size", ct.c_int)] + [(k, ct.c_char_p) for k in (
        "shared_data_dir", "user_data_dir", "distribution_name", "distribution_code_name",
        "distribution_version", "app_name")] + [("modules", ct.POINTER(ct.c_char_p)),
        ("min_log_level", ct.c_int)] + [(k, ct.c_char_p) for k in (
        "log_dir", "prebuilt_data_dir", "staging_dir")]


class Candidate(ct.Structure):
    _fields_ = [("text", ct.c_char_p), ("comment", ct.c_char_p), ("reserved", ct.c_void_p)]


class Iterator(ct.Structure):
    _fields_ = [("ptr", ct.c_void_p), ("index", ct.c_int), ("candidate", Candidate)]


def verify(package, weasel):
    dll = ct.WinDLL(str((weasel / 'rime.dll').resolve()))
    for name, args, result in (
        ('RimeSetup', [ct.POINTER(Traits)], None), ('RimeInitialize', [ct.POINTER(Traits)], None),
        ('RimeStartMaintenance', [ct.c_int], ct.c_int), ('RimeJoinMaintenanceThread', [], None),
        ('RimeFinalize', [], None), ('RimeCreateSession', [], ct.c_size_t),
        ('RimeDestroySession', [ct.c_size_t], ct.c_int),
        ('RimeSelectSchema', [ct.c_size_t, ct.c_char_p], ct.c_int),
        ('RimeSetOption', [ct.c_size_t, ct.c_char_p, ct.c_int], None),
        ('RimeClearComposition', [ct.c_size_t], None),
        ('RimeSetInput', [ct.c_size_t, ct.c_char_p], ct.c_int),
        ('RimeCandidateListBegin', [ct.c_size_t, ct.POINTER(Iterator)], ct.c_int),
        ('RimeCandidateListNext', [ct.POINTER(Iterator)], ct.c_int),
        ('RimeCandidateListEnd', [ct.POINTER(Iterator)], None),
    ):
        f = getattr(dll, name); f.argtypes = args; f.restype = result
    checks = {
        'unicode_shape_v8': [('aaha', '○'), ('pbka', '↗'), ('ybav', '。'), ('diav', '𘬀')],
        'unicode_shape_v8_abcd': [('aaah', '○')],
        'unicode_shape_v8_all_abcd': [('zabv', '明'), ('yaaa', '가'), ('wvyb', '𗀀'), ('vyba', '。')],
        'unicode_shape_v8_z': [('abvz', '明')],
        'unicode_shape_v8_yw': [('aaay', '가'), ('vybw', '𗀀')],
    }
    with tempfile.TemporaryDirectory(prefix='unishape-public-rime-') as tmp:
        root = Path(tmp)
        with zipfile.ZipFile(package) as z:
            assert all('/' not in n and '\\' not in n for n in z.namelist())
            z.extractall(root)
        (root/'default.custom.yaml').write_bytes((root/'default.custom.example.yaml').read_bytes())
        (root/'build').mkdir(); (root/'logs').mkdir()
        paths = [str(p.resolve()).encode('utf-8') for p in (weasel/'data', root, root/'build', root/'logs')]
        traits = Traits(); traits.data_size = ct.sizeof(Traits)-ct.sizeof(ct.c_int)
        traits.shared_data_dir, traits.user_data_dir, traits.staging_dir, traits.log_dir = paths
        traits.app_name = b'rime.unishape_public_verify'; traits.min_log_level = 2
        dll.RimeSetup(ct.byref(traits)); dll.RimeInitialize(ct.byref(traits))
        session = 0
        results = []
        try:
            dll.RimeStartMaintenance(1); dll.RimeJoinMaintenanceThread()
            session = dll.RimeCreateSession(); assert session
            for schema, examples in checks.items():
                assert (root/'build'/f'{schema}.schema.yaml').is_file(), schema
                assert dll.RimeSelectSchema(session, schema.encode()), schema
                dll.RimeSetOption(session, b'ascii_mode', 0)
                for code, char in examples:
                    dll.RimeClearComposition(session)
                    assert dll.RimeSetInput(session, code.encode())
                    it = Iterator(); candidates = []
                    if dll.RimeCandidateListBegin(session, ct.byref(it)):
                        try:
                            while dll.RimeCandidateListNext(ct.byref(it)):
                                candidates.append(it.candidate.text.decode('utf-8'))
                        finally: dll.RimeCandidateListEnd(ct.byref(it))
                    assert char in candidates, (schema, code, char, candidates[:20])
                    results.append({'schema': schema, 'input': code.upper(), 'expected': char, 'result': 'PASS'})
        finally:
            if session: dll.RimeDestroySession(session)
            dll.RimeFinalize()
    return {'nativeRime': 'PASS', 'schemasCompiled': len(checks), 'queries': results,
            'isolatedUserDirectory': True, 'deployedUserDataModified': False,
            'appleLinuxAndroidClientsTested': False}


if __name__ == '__main__':
    p = argparse.ArgumentParser(); p.add_argument('--zip', type=Path, required=True)
    p.add_argument('--weasel-root', type=Path, required=True); p.add_argument('--report', type=Path, required=True)
    a = p.parse_args(); report = verify(a.zip, a.weasel_root)
    a.report.write_text(json.dumps(report, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')
    print(json.dumps(report, ensure_ascii=True))
