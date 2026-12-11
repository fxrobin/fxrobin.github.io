---
layout: post
title: "6809 assembly for Thomson MO5 on Linux"
subtitle: "cross-compiling MO5 assembly with C6809"
logo: mo5-pixel-art.png
category: retro
tags: [Retro, Assembly, Thomson, MO5]
lang: en
ref: 6809-thomson-mo5-assembly-linux
permalink: /en/6809-thomson-mo5-assembly-linux/
---

<div class="intro" markdown='1'>

In the series "how to compile from Linux for another machine", the goal
of this mini-tutorial is to get a `.BIN` for the Thomson MO5 with the `C6809` assembler.

The executable file will be tested with the DCMOTO emulator by Daniel Coulom before being
transferred to a real MO5.
</div>
<!--excerpt-->

## The MO5 and the 6809

I will briefly describe here the Thomson MO5 and its famous 6809 processor.

![Thomson MO5](/images/mo5.png)

The specs of the beast:

- Motorola 6809 processor at 1 MHz
- 48 KB of memory: 16 KB of ROM, 32 KB of RAM
- 320 x 200 in 16 colors, with a constraint (2 colors every 8 pixels, per line)

In short, a crazy thing!

On the processor side:

- "accumulators" registers (data): `A` and `B`, 8 bits each. `D` being the 16-bit combination of A and B
- "pointers" registers (addresses): `X` and `Y` on 16 bits
- stack registers: `U` (User stack) and `S` (System stack) on 16 bits each
- PC register (Program Counter) on 16 bits
- DP (Direct Page) and CC (Condition Code) on 8 bits each.

And that's all ...

## Installing the 6809 assembler

To compile Motorola 6809 assembly, I will use `c6809` made by the "[PULSDEMOS](http://www.pulsdemos.com/c6809.html)" team.

> By the way, I invite you to look at the productions of this group on the Thomson TO8, it is absolutely brilliant!

The Linux binary is located in the `linux` sub-directory: `c6809`, which I copy into `/usr/share/bin`:

I test the installation by running the `c6809` command:

```bash
$ c6809
Compilateur Macro/Assembler-like
  Francois MOURET (c) C6809 v 0.83 - mars 2010

C6809 [options] fichier_source fichier_destination

  options :
  -h  aide de ce programme
  -o  option(s) d'assemblage (NO, OP, SS, WE, WL et WS)
      les parametres d'option (tous desactives par defaut) doivent
      etre separes par des '/'
  -b  type de la sortie (binaire non lineaire par defaut)
      l  binaire lineaire
      h  binaire hybride
      d  donnee
  -d  passage d'argument (<symbole>=<valeur>)
  -c  cree les fichiers ASM au format Thomson
  -q  notifie le depassement de 40 caracteres par ligne (300 par defaut)
  -e  groupe les messages d'erreur du listing (ordre de ligne par defaut)
  -s  ordre d'affichage des symboles du listing (alphabetique par defaut)
      e  par erreur de symbole
      t  par type de symbole
      n  par frequence d'utilisation
  -a  Notifie la compatibilite (assembleur virtuel par defaut)
      a  ASSEMBLER1.0 et ASSEMBLER 2.0
      m  MACROASSEMBLER 3.6
  -m  + TO/TO7/MO machine de travail (TO par defaut)

```

Everything works.

## Compiling an MO5 program

I write a small assembly program for the MO5 (be careful, it is not compatible with the TO7 and +)


`hello.ass`
```
(main)MAIN.ASM   * Main program marker

DEBUT
    ORG $6000
    LDX #MESSAGE
AFFICHE		
    LDB ,X+
    BEQ FIN
    SWI 
    FCB $02
    BRA AFFICHE

FIN
    RTS

MESSAGE
    FCS "HELLO LES THOMSONISTES !",0
    END
```

> The program will be located at address $6000.

I compile this new masterpiece with `c6809`:

```bash
$ c6809 -mMO hello.ass HELLO.BIN
Macro Pass
Pass1
Pass2

000000 Total Errors

000004 Total Symbols
```

I can display the compiled code:

```bash
cat codes.lst 
```

```plaintext
/*--------------------------------------------------------------*
 * Compilé avec C6809 v0.83                                     *
 *--------------------------------------------------------------*
 * Fichier source      : hello.ass
 * Fichier destination : HELLO.BIN
 * Contenu :
 *     Main     0:MAIN.ASM     174
 *--------------------------------------------------------------*/

Macro Pass
Pass1
Pass2
      2
      3        0000               DEBUT
      4        6000                      ORG $6000
      5  3     6000 8E   600C            LDX #MESSAGE
      6        6003               AFFICHE
      7  4+2   6003 E6   80              LDB ,X+
      8  3     6005 27   04              BEQ FIN
      9  19    6007 3F                   SWI
     10        6008 02                   FCB $02
     11  3     6009 20   F8              BRA AFFICHE
     12
     13        600B               FIN
     14  5     600B 39                   RTS
     15
     16        600C               MESSAGE
     17        600C 48 45 4C 4C          FCS "HELLO LES THOMSONISTES !",0
               6010 4F 20 4C 45
               6014 53 20 54 48
               6018 4F 4D 53 4F
               601C 4E 49 53 54
               6020 45 53 20 21
               6024 00
     18                  0000            END

000000 Total Errors

000004 Total Symbols
     1x          Label 6003 AFFICHE
     0x          Label 0000 DEBUT
     1x          Label 600B FIN
     1x          Label 600C MESSAGE
```


The produced file is a `.BIN`  which is only 47 bytes long:

```bash
$ hexdump -C HELLO.BIN 
00000000  00 00 25 60 00 8e 60 0c  e6 80 27 04 3f 02 20 f8  |..%`..`...'.?. .|
00000010  39 48 45 4c 4c 4f 20 4c  45 53 20 54 48 4f 4d 53  |9HELLO LES THOMS|
00000020  4f 4e 49 53 54 45 53 20  21 00 ff 00 00 00 00     |ONISTES !......|
0000002f
```

I generate a `.fd` floppy disk with DOS support and import the file with the `DCFDUTIL` tool

![DCFDUTIL](/images/6809-thomson-mo5-assembly-linux/dcfdutil.png){: .fakescreen}

Then I can launch the emulator with this floppy disk, load the program and run it.

The best way for that is to prepare a small BASIC program that will also be added to the floppy disk:

`RUNME.BAS`

```plaintext
10 LOADM "HELLO.BIN"
20 EXEC &H6000
```

I launch DCMOTO, with Wine on Linux, in MO5 mode with the `demo.fd` floppy disk

![DCMOTO](/images/6809-thomson-mo5-assembly-linux/dcmoto.png){: .fakescreen}

Tada!

## Conclusion

The most difficult part, in all of this, is to create the floppy disk image and to launch the emulator! Being on Linux, I would have liked
to be able to script all that.

I invite you to (re)discover this simple but efficient machine, which allowed me to discover computers and programming
when I was 10 years old! At the time I had the "Assembleur" cartridge and a big (very big) book!

## Links

- DCMOTO by Daniel Coulom: <http://dcmoto.free.fr/>
- PULSDEMOS: <http://www.pulsdemos.com/>
- The 6809 MO/TO assembler for Linux and Windows: <http://www.pulsdemos.com/c6809.html>
- logicielsmoto.com: <http://www.logicielsmoto.com/home.php>
- CFG "8 bits" forum: <https://forum.system-cfg.com/viewforum.php?f=1>
