# wobkot

Updated userland to use newer JSC bugs.

| Console | Supported firmwares |
|:---------:|:---------------------:|
| PS4 | 9.00 - 14.02 |
| PS5 | 3.00 - 13.60 |

# How to use

- place payloads based on console:
  - for ps5: `elfldr-ps5.elf` (v0.28 or higher) in `src/ps5` folder.
  - for ps4: `payload.bin` in `src/ps4` folder.
- accessed based on:
  - if web browser is installed: run `py host.py` then open console web browser and type `https://{PC_IP}`.
  - if web browser is not installed: run `py host.py` then `py fakedns.py` in another terminal, then set PS4/5 dns to `PC_IP` and open User Guide.

# References

- [CSSFontFace-Exploit](https://github.com/ntfargo/CSSFontFace-Exploit)
- [PS5-Webkit-Execution](https://github.com/ChendoChap/PS5-Webkit-Execution)
- [psfree-lapse](https://github.com/Al-Azif/psfree-lapse)
- [vue-after-free](https://github.com/Vuemony/vue-after-free)
- [PS4-webkit-exploit-6.XX](https://github.com/synacktiv/PS4-webkit-exploit-6.XX)
- [slopkit](https://github.com/jordyidk/slopkit)
- [Relapse-Exploit](https://github.com/ntfargo/Relapse-Exploit)
- [afterglow-web](https://github.com/well0nez/afterglow-web)

# Credits

Special thanks to:

- Nathan Fargo [writeup](https://linearfox.com/blog/cssfontface-uaf-playstation)
- nhk
- Dr.Yenyen
- AlAzif
- ArabPixel
- synacktiv [writeup](https://www.synacktiv.com/publications/this-is-for-the-pwners-exploiting-a-webkit-0-day-in-playstation-4) 
- cow
- idlesauce
- jordy
- ChendoChap
- sonic-iso
- SISTRo
- m0zz
- sb
