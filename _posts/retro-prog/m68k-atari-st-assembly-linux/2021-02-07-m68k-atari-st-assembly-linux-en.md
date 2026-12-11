---
layout: post
title: "68000 assembly for Atari ST on Linux"
subtitle: "compiling assembly for TOS with VASM and VLINK"
logo: atari-st-full-scene-small.png
category: retro
tags: [Retro, Assembly, Atari]
lang: en
ref: m68k-atari-st-assembly-linux
permalink: /en/m68k-atari-st-assembly-linux/
---

<div class="intro" markdown='1'>

This short tutorial shows how to compile, from Linux, an assembly program for the TOS of the Atari ST
with the `vasm` compiler and the `vlink` *linker*.

The executable file will be run with the HATARI emulator, like in the article about [cross-compiling
in C](/c-programming-for-atari-st-with-linux/).
</div>
<!--excerpt-->


## Installing the 68000 ASSEMBLY cross-compiler

To compile Motorola 68000 (M68K) assembly, I will use `vasm`.
Indeed, `vasm` is a multi-platform compiler (my Linux included), multi-target (the M68K included).

So I will get the source code (in C) of `vasm` and `vlink` and compile them for my 64-bit Linux.

I get the sources of `vasm`, which I compile and copy into `/usr/local/bin`:

```bash
$ curl http://sun.hasenbraten.de/vasm/release/vasm.tar.gz | tar -xz
$ cd vasm
$ make CPU=m68k SYNTAX=mot
$ sudo cp vasmm68k_mot /usr/local/bin
$ sudo cp vobjdump /usr/local/bin
```

I do almost the same thing for `vlink`:

```bash
$ curl http://sun.hasenbraten.de/vlink/release/vlink.tar.gz | tar -xz
$ cd vlink
$ make
$ sudo cp vlink /usr/local/bin
```

The tools are ready.

## Compiling a TOS program

I write a small assembly program, which follows the Motorola syntax but also the Devpack one.

> To understand this little program, I invite you to watch [this video](https://www.youtube.com/watch?v=w9G-DidbTeU) by Vincent Rivière.

`hello.s`
```
; ---------------------------------------------------
; Hello, Bitmap Brothers! in assembly for Atari ST 
; (inspired by the HelloWorld from Vretrocomputing, 2019.)
; Date : 02/2021
; ---------------------------------------------------

; -- START ----------------------------------------------------------------------
; display the message
	PEA     MESSAGE	        ; 4 bytes on the stack (PEA = PUSH EFFECTIVE ADDRESS)
	MOVE.W	#9,-(sp)		; 2 bytes on the stack (9 = print string)
	TRAP	#1
	ADDQ.L	#6,sp			; stack adjustment 6 bytes

; wait for a key
	MOVE.W	#8,-(sp)		; 2 bytes on the stack (8 = wait for keyboard)
	TRAP	#1
	ADDQ.L	#2,sp			; stack adjustment of 2 bytes

; end of process, back to GEM
	CLR.W   -(sp)			; 1 byte on the stack
	TRAP    #1				; no need to adjust
; -- END ------------------------------------------------------------------------

; -- EQUATES ------------------------------------
CR	EQU	$0D	; ASCII Carriage Return
LF	EQU	$0A	; ASCII Line Feed
ES	EQU	$00	; End of string 
EA	EQU	$82 ; E with acute accent according to the ASCII table
; -- EQUATES ------------------------------------

; -- DATA -----------------------------------------------
MESSAGE:
	DC.B	  "Hello Bitmap Brothers!",CR,LF
	DC.B	  "----------------------",CR,LF
	DC.B      "- Compil",EA," avec vasm sur Linux",CR,LF
	DC.B      "- Link",EA," avec vlink sur Linux",CR,LF
	DC.B	  "----------------------",CR,LF
	DC.B	  "<APPUYER SUR UNE TOUCHE>",CR,LF,ES
; -- DATA -----------------------------------------------
```

> Note the use of the ASCII code $82 (hexadecimal) which matches the `é` character in the ASCII table
> of the Atari ST. This "trick" is mandatory because the source code on Linux is in `UTF-8`.
> The Atari ST would be unable, with the default routines, to display this character encoded on 2 bytes,
> if it was left as is in the source code.

I compile this new masterpiece with `vasm`:

```bash
$ vasmm68k_mot hello.s -Felf -o hello.elf
vasm 1.8j (c) in 2002-2020 Volker Barthelmann
vasm M68k/CPU32/ColdFire cpu backend 2.3n (c) 2002-2020 Frank Wille
vasm motorola syntax module 3.14c (c) 2002-2020 Frank Wille
vasm ELF output module 2.7 (c) 2002-2016,2020 Frank Wille

CODE(acrx2):	          184 bytes
```

Then I use the *linker* to produce the executable file:

```bash
$ vlink hello.elf -bataritos -o HELLO.TOS
```

The directory now contains the executable program `HELLO.TOS`, which can only be
run by a real Atari ST or an emulator like HATARI.

```bash
$ hatari -t /usr/local/share/tos/etos256fr.img HELLO.TOS
```
> I put the EmuTOS ROM beforehand in `/usr/local/share/tos`.

![TOS Result](/images/m68k-atari-st-assembly-linux/tos-result.png){: .fakescreen}

## Conclusion

The `vasm` and `vlink` tools are very powerful and produce a "teeny-tiny" executable, here 300 bytes! (yes, bytes!)

That is exactly what we are looking for in assembly, on top of chasing maximum performance and being able
to access the machine, and its features, at the lowest level.

## Links

- VASM: <http://sun.hasenbraten.de/vasm>
- VLINK: <http://sun.hasenbraten.de/vlink>
- Using VASM and VLINK: <https://www.chibiakumas.com/z80/vasm.php>
- Dr. Volker Barthelmann´s Compiler Page: <http://www.compilers.de/>
- Hatari: <https://hatari.tuxfamily.org/>
- EmuTOS: <https://emutos.sourceforge.io/>
- M68K programming: <https://www.chibiakumas.com/68000/>
- Vretrocomputing YouTube channel: <https://www.youtube.com/c/Vretrocomputing>
- Vretrocomputing Facebook page: <https://www.facebook.com/Vretrocomputing/>
