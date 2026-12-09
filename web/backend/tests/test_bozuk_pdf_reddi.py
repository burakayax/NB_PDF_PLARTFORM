"""Bozuk/yarım PDF, boş sayfalı "başarılı" çıktı üretmek yerine açık bir iletiyle reddedilir."""
import pytest
from fastapi import HTTPException

from app.core.pdf_security import DAMAGED_PDF_TR, validate_pdf_before_processing



def test_yarim_dosya_reddedilir(tmp_path):
    p = tmp_path / "yarim.pdf"
    p.write_bytes(b"%PDF-1.7\n" + b"\x00\x13\x37" * 200)
    with pytest.raises(HTTPException) as e:
        validate_pdf_before_processing(p)
    assert e.value.status_code == 400 and e.value.detail == DAMAGED_PDF_TR


def test_onarim_araci_bozuk_dosyayi_alabilir(tmp_path):
    p = tmp_path / "yarim.pdf"
    p.write_bytes(b"%PDF-1.7\n" + b"\x00\x13\x37" * 200)
    validate_pdf_before_processing(p, allow_damaged=True)


def test_saglam_ve_parolali_dosya_gecer(tmp_path):
    import pikepdf

    with pikepdf.new() as pdf:
        pdf.add_blank_page()
        pdf.save(tmp_path / "saglam.pdf")
        pdf.save(tmp_path / "parolali.pdf", encryption=pikepdf.Encryption(user="1234", owner="sahip"))
    validate_pdf_before_processing(tmp_path / "saglam.pdf")
    validate_pdf_before_processing(tmp_path / "parolali.pdf")
