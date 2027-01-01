//#region Constants
class Elf {
  /** @param {Uint8Array<ArrayBufferLike>} u8 */
  constructor(name, u8) {
    this.name = name;
    this.size = u8.length;
    this.addr = u8.buffer.data();

    this.ehdr = Elf64_Ehdr.new(this.addr);

    if (this.ehdr.e_ident[0] !== 0x7f || this.ehdr.e_ident[1] !== 0x45 || this.ehdr.e_ident[2] !== 0x4c || this.ehdr.e_ident[3] !== 0x46) {
      throw new Error(`${this.name} has invalid ELF signature !!`);
    }

    if (this.size < Elf64_Ehdr.sizeof || this.size < Elf64_Phdr.sizeof + this.ehdr.e_phoff.i || this.size < Elf64_Shdr.sizeof + this.ehdr.e_shoff.i) {
      throw new Error(`${this.name} has invalid ELF structure !!`);
    }

    this.phdr = Elf64_Phdr.new(this.addr.add(this.ehdr.e_phoff));
    this.shdr = Elf64_Shdr.new(this.addr.add(this.ehdr.e_shoff));

    for (let i = 0; i < this.ehdr.e_phnum.i; i++) {
      const phdr = this.phdr[i];
      if (phdr.p_offset.add(phdr.p_filesz).gt(this.size)) {
        throw new Error(`${this.name} is truncated !!`);
      }
    }
  }

  load() {
    let min_vaddr = new BInt(-1);
    let max_vaddr = new BInt(0);

    // Compute size of virtual memory region.
    for (var i = 0; i < this.ehdr.e_phnum; i++) {
      const phdr = this.phdr[i];
      const start = phdr.p_vaddr;
      const end = phdr.p_vaddr.add(phdr.p_memsz);

      if (min_vaddr.gt(start)) {
        min_vaddr = start;
      }

      if (max_vaddr.lt(end)) {
        max_vaddr = end;
      }
    }

    this.map_size = max_vaddr.alignUp(PAGE_SIZE).sub(min_vaddr.alignDown(PAGE_SIZE));

    let flags = MAP_SHARED;

    if (this.ehdr.e_type == ET_DYN) {
      this.map_addr = 0;
    } else if (this.ehdr.e_type == ET_EXEC) {
      this.map_addr = min_vaddr;
      flags |= MAP_FIXED;
    } else {
      throw new Error(`${this.name} has unsupported ELF type !!`);
    }

    const prot = PROT_READ | PROT_WRITE | PROT_EXEC;

    this.exec_fd = fn.jitshm_create.invoke(this.name, this.map_size, prot);
    logger.debug(`exec_fd: ${this.exec_fd}`);
    if (this.exec_fd === -1) {
      throw new SyscallError('Unable to create JIT shared memory with rwx !!');
    }

    this.map_addr = fn.mmap.invoke(this.map_addr, this.map_size, prot, flags, this.exec_fd, 0);
    if (this.map_addr.eq(-1)) {
      throw new SyscallError(`Unable to mmap ${this.name} !!`);
    }

    if (fn.mname.invoke(this.map_addr, this.map_size, this.name)) {
      throw new SyscallError(`Unable to name mapped memory ${this.map_addr} with size ${this.map_size} to ${this.name}`);
    }

    logger.debug(`${this.name} mapped into ${this.map_addr} size ${this.map_size} !!`);

    // Parse program headers.
    for (let i = 0; i < this.ehdr.e_phnum; i++) {
      const phdr = this.phdr[i];
      if (phdr.p_type === PT_LOAD) {
        if (phdr.p_memsz.eq(0) || phdr.p_filesz.eq(0)) {
          continue;
        }

        const dst = this.map_addr.add(phdr.p_vaddr);
        const src = this.addr.add(phdr.p_offset);
        const sz = phdr.p_filesz;

        mem.copy(dst, src, sz);
      }
    }

    // Apply relocations.
    for (let i = 0; i < this.ehdr.e_shnum; i++) {
      const shdr = this.shdr[i];
      if (shdr.s_type !== SHT_RELA) {
        continue;
      }

      const relocs = Elf64_Rela.new(this.addr.add(shdr.s_offset));

      for (let j = 0; j < shdr.s_size / Elf64_Rela.sizeof; j++) {
        const reloc = relocs[j];
        if (reloc.r_info.eq(R_X86_64_RELATIVE)) {
          const org = this.map_addr.add(reloc.r_offset);
          const addr = this.map_addr.add(reloc.r_addend);

          arw.view(org).setBInt(0, addr, true);
        }
      }
    }

    this.entry = this.map_addr.add(this.ehdr.e_entry);

    logger.debug(`${this.name} entry: ${this.entry}`);
  }

  unload() {
    if (fn.munmap.invoke(this.map_addr, this.map_size)) {
      throw new SyscallError(`Unable to munmap ${this.name} !!`);
    }

    if (fn.close.invoke(this.exec_fd) === -1) {
      throw new SyscallError(`Unable to close fd ${this.exec_fd} !!`);
    }

    this.entry = undefined;
  }

  run(args) {
    const ret_addr = mem.alloc(8);
    const pthread_addr_addr = mem.alloc(8);

    if (fn.pthread_create.invoke(pthread_addr_addr, 0, this.entry, args)) {
      throw new Error(`Unable to create ${this.name} thread !!`);
    }

    const pthread_addr = arw.view(pthread_addr_addr).getBInt(0, true);
    const pthread_id = arw.view(pthread_addr).getBInt(0, true);

    logger.info(`Created ${this.name} thread with id ${pthread_id} !!`);

    if (fn.pthread_join.invoke(pthread_addr, ret_addr)) {
      throw new Error(`Unable to join ${this.name} thread !!`);
    }

    const ret = arw.view(ret_addr).getInt32(0, true);

    logger.info(`${this.name} thread returned ${ret} !!`);

    return ret;
  }
}
//#endregion
//#region Structs
const Elf64_Ehdr = new Struct('Elf64_Ehdr', [
  { type: 'Uint8', name: 'e_ident', count: 16 },
  { type: 'Uint16', name: 'e_type' },
  { type: 'Uint16', name: 'e_machine' },
  { type: 'Uint32', name: 'e_version' },
  { type: 'Uint64', name: 'e_entry' },
  { type: 'Uint64', name: 'e_phoff' },
  { type: 'Uint64', name: 'e_shoff' },
  { type: 'Uint32', name: 'e_flags' },
  { type: 'Uint16', name: 'e_ehsize' },
  { type: 'Uint16', name: 'e_phentsize' },
  { type: 'Uint16', name: 'e_phnum' },
  { type: 'Uint16', name: 'e_shentsize' },
  { type: 'Uint16', name: 'e_shnum' },
  { type: 'Uint16', name: 'e_shstrndx' },
]);

const Elf64_Phdr = new Struct('Elf64_Phdr', [
  { type: 'Uint32', name: 'p_type' },
  { type: 'Uint32', name: 'p_flags' },
  { type: 'Uint64', name: 'p_offset' },
  { type: 'Uint64', name: 'p_vaddr' },
  { type: 'Uint64', name: 'p_paddr' },
  { type: 'Uint64', name: 'p_filesz' },
  { type: 'Uint64', name: 'p_memsz' },
  { type: 'Uint64', name: 'p_align' },
]);

const Elf64_Shdr = new Struct('Elf64_Shdr', [
  { type: 'Uint32', name: 's_name' },
  { type: 'Uint32', name: 's_type' },
  { type: 'Uint64', name: 's_flags' },
  { type: 'Uint64', name: 's_addr' },
  { type: 'Uint64', name: 's_offset' },
  { type: 'Uint64', name: 's_size' },
  { type: 'Uint32', name: 's_link' },
  { type: 'Uint32', name: 's_info' },
  { type: 'Uint64', name: 's_addralign' },
  { type: 'Uint64', name: 's_entsize' },
]);

const Elf64_Rela = new Struct('Elf64_Rela', [
  { type: 'Uint64', name: 'r_offset' },
  { type: 'Uint64', name: 'r_info' },
  { type: 'Int64', name: 'r_addend' },
]);
//#endregion
