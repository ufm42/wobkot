# wobkot


## Console Support

| Console | Supported Firmwares | Usage Mode |
|:-------:|:-------------------:|:----------:|
| PS4 | 9.00 - 14.02 | Offline Cache |
| PS5 | 3.00 - 13.60 | Online |

## How to Use

1. Place the required payloads in their respective console directories:
   - **PS5:** Place `elfldr.elf` and `kexp.bin` in the `src/ps5` folder.
   - **PS4:** Place `payload.bin` in the `src/ps4` folder.

   **Important:** For PS4, make sure `payload.bin` is present in `src/ps4` before starting the host. If this file is missing, the offline cache process will fail and display a cache error in the console browser.

2. Start the host:
   ```bash
   python host.py
   ```

3. Open the console's web browser and navigate to:
   ```text
   https://{PC_IP}
   ```

4. Follow the appropriate process for your console:
   - **PS4:** The host automatically initializes the offline cache. Once the cache has been successfully created, the exploit can be accessed offline through the local host.
   - **PS5:** The host bypasses the offline cache initialization page and proceeds directly to the online exploit entry point.

**Note:** The offline cache feature is intended for PS4 only. PS5 continues to use the original online loading process.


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
