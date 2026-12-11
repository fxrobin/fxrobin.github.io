---
layout: post
title: "The bootsector of a THOMSON floppy disk"
subtitle: "Writing a program in the bootsector of a floppy disk with the help of Groovy."
logo: thomson-to8.png
category: retro
tags: [Retro, Assembly, Thomson, TO8]
lang: en
ref: 6809-thomson-to8-bootsector
permalink: /en/6809-thomson-to8-bootsector/
---

<div class="intro" markdown='1'>

Back to 1986, Great Scott! I'm going to explain to you how the *bootsector* worked on 
3'1/2 double-sided floppy disks, on the THOMSON TO8.

The goal: understand the structure of the *bootsector* to put in it a small program written in
assembly language, which will run automatically.

</div>
<!--excerpt-->

If you already know a bit of assembly on THOMSON, and especially on the TO8, it will
be a lot easier for you to understand this article.

Like the teaching of Master Yoda, master hexadecimal, you must! If, when I tell you `$FF`, you don't know that it
represents a byte where all the bits are set to 1, and that its decimal value is 255, you will have some trouble to follow
what comes next.

Since we use modern machines to make programs for old computers, we won't hold back
and we will use [Groovy](https://groovy-lang.org) for some tasks, outside of the TO8.

Let's go!

## A quick reminder about the TO8

I will briefly describe here the Thomson TO8 and its famous 6809 processor.

![Thomson TO8](/images/to8.png)

The specs of the beast:

- Motorola 6809 processor at 1 MHz (yes, mega-Hertz, not giga-Hertz!)
- 256 KB of memory, expandable to 512 KB
- Resolutions:
  - 320 x 200 in 16 colors, with a constraint (2 colors every 8 pixels, per line)
  - 160 x 200 in 16 colors, without constraint (the famous Bitmap 16 mode, or BM16 for friends)
  - 320 x 200 in 4 colors, without constraint
  - 640 x 200 in 2 colors, without constraint

In short, again, a crazy thing!

About the processor:

- "accumulators" registers (data): `A` and `B`, 8 bits each. `D` being the 16 bits combination of A and B
- "pointers" registers (addresses): `X` and `Y` on 16 bits
- stack registers: `U` (User stack) and `S` (System stack) on 16 bits each
- "Program Counter" register: `PC` on 16 bits
- `DP` (Direct Page) and `CC` (Condition Code) registers on 8 bits each.

And that's all... but above all, full of hidden secrets, and today I'm going to talk about the **bootsector**!

## Why fiddle with a TO8 in 2022?

Strangely, the internals of computers are not really taught anymore in higher education today. No need to say that I find it a pity. Yes, there will be some schools, as exceptions, where it is taught, but it's rather anecdotal. The lowest level language often taught is C, which hides a huge amount of concepts, no offense to those who think they already do very low level things in C.

In this sense, I think it is important to go back to the fundamentals. Out of nostalgia, [because I could enjoy them when I was young](/about/), I think that THOMSON computers (and those of their generation, 8 bits, or even 16 bits) are wonderful tools for understanding: there is no barrier between the code you write and the machine (processor and components) which runs it.

The good thing with THOMSON computers is that you can still find some at affordable prices, second-hand obviously (80 EUR for a MO5, 150 EUR for a TO8, roughly) and thanks to their SCART output, they can still be plugged into current screens and TVs.

Finally, there are free emulators, like DCMOTO, TEO, THEODORE, THEODORE-WIDE-DOT, which run on many platforms.

So I advise you to have a look at the website of Daniel Coulom: <http://dcmoto.free.fr/> or to get our *fork* of THEODORE, which includes some extra features and which is a *CORE* for RETROARCH: <https://github.com/wide-dot/theodore>. Personally, I use our fork on LINUX AMD64 and on RASPBERRY with RETROPIE. For debugging, I use DCMOTO with Wine, still on LINUX, because its DEBUGGER is very handy.

## What is the point of making a bootsector on TO8?

Simple question, simple answers:

- because it's fun!
- **to get rid of the BASIC and of the memory it occupies.**

This answer is a bit abrupt, so let me explain a little more.

After pressing the `1` or `B` key in the case of BASIC 512, or `2` or `C` in the case of BASIC 1.0,
the TO8 will: 

1. automatically read the bootsector on the floppy disk, if there is one, 
2. load it in memory at address `$6200`
3. run it, after some checks (signature, checksum).

If the bootsector does not contain any particular program, the BASIC, which lives in ROM, is launched and initializes itself.

Finally, if the user pressed `B` or `C`, the BASIC, now initialized, will try to load the `AUTO.BAT` file on the first side (side `0`) of the floppy disk to run it. 

If the bootsector program does not need the BASIC, which will be the case for many programs and games written only in assembly, then it gets the "hand" right after loading. The BASIC will not run, so all the memory will be available for our program.

In practice, we can use the memory from address `$6300`, or even `$6280` to not lose a single byte, or even `$6000` or `$6100` if we decide to do without the routines offered respectively by the monitor and the extra-monitor. But be careful not to overwrite the code of the bootsector which is running at `$6200 + PC`, especially when using the `PUTC` routine of the monitor, which initializes a buffer in this area. (But there is a trick...)

> "The monitor", the screen?

The monitor, in THOMSON jargon, is a library of routines and data, located in ROM, which makes our life easier: writing characters on the screen, reading or writing data on a floppy disk, polling the keyboard, changing the resolution, making sound, etc.

On the TO8, we also have the extra-monitor: a library of additional routines (math functions, "advanced" graphics, etc.).

## The bootsector

### Structure of a 3.5 inch floppy disk

A quick reminder about floppy disks:

![FloppyDisk](/images/6809-thomson-to8-bootsector/floppy-disk-structure.png)


About the structure of the double-sided, double density floppy disks used by the TO8:
- sides are numbered from 0 to 1, 
- tracks from 0 to 79, 
- sectors from 1 to 16. You can notice that, strangely, they are not numbered from 0 to 15.
  
Given that a sector contains 256 bytes: 256 bytes x 16 sectors x 80 tracks = 327 680 bytes.
**One side contains roughly 320 KB.**

The *bootsector* is located on **side 0, track 0, sector 1**. To keep it simple, it's the very first sector of the floppy disk, made of 256 bytes.

### Sequence and structure of the bootsector

From the TO8 welcome menu, if you press `1` or `B` or `2` or `C`, the TO8 will fetch the 256 bytes of the *bootsector* on the floppy disk, put them at the fixed address `$6200` and finally run the program at this address with a `JSR`.

So we can put executable code in it, as long as the compiled code does not exceed 248 bytes. (255 - 8: you will see later why we have 8 bytes less).

It looks simple, seen like this, but the code written in the *bootsector* must go through some modifications, compared to a classic BINARY program, to be run by the TO8:

| Offset(s) | Content |  Remark(s)|
|-----------|---------|-------------|
| 0 to 119   | the compiled code in RAW format | Each byte must be transformed into its *two's complement*. If the BIN code is smaller than 120 bytes, the rest must be set to `$00` |
| 120 to 125 | a signature written in hexadecimal `42 41 53 49 43 32` | which stands for `BASIC2` in ASCII. |
| 126       | `$00`   | Fixed byte set to zero
| 127       | Checksum | checksum of the RAW part between offsets 0 and 119 + checksum of the signature part. See details below |
| 128 to 255 | RAW code or DATA or `$00` | classic format without two's complement.

**If the format of the bootsector is not respected (two's complement + checksum), the TO8 will run nothing, even if the program is correct.**

### Two's complement, what is it?

Roughly, it's a transformation often used in computing. In our case, it transforms a byte into another one, and lets us get the original byte back. The transformation is bijective.

To compute it, it's very simple: `256 - a = b`, where `a` is the original byte and `b` its two's complement.

To get b back, it's simple, middle school level I think: `256 - b = a`, and boom! We get b back from a, knowing that it is its two's complement.

In practice, to compute the two's complement of a byte, we invert all the bits and add 1. In Java, it gives `data = ~data + 1` (*data* is the byte to transform, the `~` operator inverts the bits and `+1` adds 1).

### The signature at offset 120, what is that?

> As a preamble to this paragraph, I thank Daniel Coulom for the information about the signature given on the [system-cfg](https://forum.system-cfg.com/viewtopic.php?p=217836#p217836) forum.

In the previous paragraph, I said that the signature to put at offset 120 was `BASIC2`. That's the case when you want the *bootsector* to start automatically, whatever key is pressed (`1`, `2`, `B` or `C`) on the TO8.

If the signature `BASIC1` is put instead of `BASIC2`, the *bootsector* will not start automatically when pressing `1` or `B`. Only BASIC 1.0 (so `2` or `C` on TO8) will launch the *bootsector*.

With or without the `BASIC2` signature, BASIC 1.0 always launches the *bootsector*.
- In BASIC 128 or 256, the *bootsector* is launched automatically if the signature is there, otherwise it is not launched.
- In this last case, you can launch the *bootsector* with the command `EXEC &HA007` (MO) or `EXEC &HE007` (TO).

There are cases where you must not put the `BASIC2` string, for example on a DOS floppy disk:
- the *bootsector* will not run in BASIC 128 or 512, because they already contain the DOS. 
- on the other hand, in BASIC 1.0, it will run and load the DOS, which is needed in this case to "operate" the floppy disk correctly.

In this article, I'm on TO8, and I want the *bootsector* to start automatically whatever menu is selected. So I choose to write the `BASIC2` signature.

### Digression: why the "RAW" format and not "BIN"?

This paragraph is a bit "off-topic", but if you were wondering about the difference between a `RAW` file and a `BIN` file, I can't resist giving a few elements.

The RAW format, as its name says, is a raw format, without header, without end marker. 

The BIN format is a bit more advanced: it can contain several binary chunks (programs, data, graphics, etc.) located at different addresses, in a single file. So the BIN format contains, in addition to the binary data, information about the length in bytes and the load address of each chunk.

Here is the content of a BIN format:

```
00  ([XX XX] [XX XX] [XX XX XX XX XX ...]) * N) 00 00 00 00
HDR   SIZE    ADDR    DATA                      TRAILER
```

- HDR: HEADER, first byte set to zero
- SIZE: SIZE, 16 bits integer representing the size of the binary chunk to read.
- ADDR: LOAD ADDRESS, 16 bits integer representing the address where the DATA chunk is written.
- DATA: sequence of bytes (program OPCODES or data)
- TRAILER: the end of the file, `00 00 00 00`, so it means "size 0, load address $0000", and so that there is no more chunk to load in memory. Some say that `00 00 00 00` is the *trailer* of a BIN file, it is in fact the header of a chunk telling that its size is zero (and that the file is over)

A "SIZE, ADDR, DATA" set can be repeated several times (N), until we hit the *trailer*.   

To sum up:

- a BIN file is a concatenation of several binary "chunks", of various sizes, which can be loaded in memory at different addresses.
- the RAW format has only one chunk: the DATA, which can of course be instructions, without any size or load address information. So it is much simpler to read.

### And what about the checksum?

This is the most twisted part, or the funniest one, your choice. Hold on tight!

> Let's remind, just in case, that a checksum is usually the simple addition of a sequence of bytes, which is the case here.

The checksum is represented by a short integer, often a single byte actually, even if the real sum
is much bigger: this way we stay within values between 0 and 255. It is generally used for an integrity
check, to verify that the code has not been altered, on purpose or not.

To compute the checksum, you have to:

1. initialize the checksum with the value `$55`. Why? Because! In binary it gives an alternation of 0 and 1: `$55` == `01010101`, which is interesting as a starting point for a checksum.
2. add it to the checksum of the `BASIC2` signature. This checksum is obtained by adding *the two's complement of each byte of the signature, and not its original bytes*. As the content of the signature is fixed (`BASIC2`), the computation of the signature checksum does not change. So we will write the result directly, since nice people computed it long before us: `$6C`. However, if you feel like it, it could have been computed dynamically.
3. add it to the checksum of **all the original bytes** located between 0 and 129. For this computation, we don't take the two's complement of each byte into account, but really the value of the original byte. 

To sum up: `checksum = $55 + $6C + checksum_first_part`

> That's funny, for the checksum of the signature, we took the two's complement, and yet the bytes are written 
> as is, while for the bytes from 0 to 129, we compute the checksum on the original bytes, whereas in the end 
> the two's complements will be in the bootsector. It's funny, even twisted.
> And what's the point in our case?

I don't have a definite answer on this. In my opinion, it's on purpose, to make the content of a *bootsector* complex,
so that anybody able to write a bit of assembly could not easily modify it. It's a kind of small 
protection, knowing that there is no documentation about it. We can consider it as a kind of code obfuscation.

The only way to understand how it works is to disassemble the ROM instructions which load the *bootsector* in memory and start its execution: not within everybody's reach, back in the day, without internet.

Now that we know all this, you will be able to code your program... with a few small restrictions because of the memory area used: indeed, the "monitor", which we use to write characters on the screen, uses a part of the address range starting at `$6200` to store its variables. If we call the monitor and the `PUTC` routine from our code located at `$6200`, it will be partly overwritten by these variables, which will cause a nice runtime error.

So the good idea is to do the minimum in the code of the bootsector, but a smart minimum:

1. load the content of the N sectors located after the bootsector (so sectors 2, 3, 4 etc.)
2. put the content of these sectors starting at `$6300` (so 256 bytes after `$6200`, if you follow me)
3. JSR to `$6300`, because we want to launch our program!

## Making a bootsector 

### The 6809 assembly code

So the goal of the bootsector code is to load N sectors starting from sector 2 included and to put them starting at address `$6300`.
These elements will be given with *EQUATES*, they are "parameters" of the program which can vary depending on the needs

```
START_SECTOR    EQU $02          ** first sector to read, here 2 
NB_READ_SECTORS EQU $02          ** number of sectors, here we read 2 sectors = 512 bytes (2 x 256 bytes)
TARGET_ADDR     EQU $6300        ** load address of the final program
```

To read the sectors, we will use the monitor routines for this action.

> But? You said that the monitor used the $6200 memory area, so we can't use it, because it may overwrite the area
> used by the bootsector program!

Luckily, we can! The routines that read data from the floppy drive don't touch this area!
So we can use them without any problem! Saved!



`bootsector.asm`
```
*****************************************************
* BOOTLOADER
*
* Loads N sectors starting from sector 2 of the first
* track of the current drive to a load address
* defined by the TARGET_ADDR equate.
*
* See the equates for the parameters.
*
* Author: F.X. Robin, Feb. 2022
* Inspired by "bootbloc" from Samuel Devulder March 2012
*****************************************************

** EQUATES PARAMETERS -------------------------------
START_SECTOR    EQU $02          ** first sector to read, here 2 
NB_READ_SECTORS EQU $02          ** number of sectors, here we read 2 sectors = 512 bytes (2 x 256 bytes)
TARGET_ADDR     EQU $6300        ** load address of the final program

** EQUATES ROUTINES and REGISTERS ----------------------------------------------------------------------------
DKCO                   EQU $E82A ** routine for floppy disk operations
REG_TARGET_ADDR        EQU $604F ** register to set the target address of the data 
REG_DISKOP             EQU $6048 ** register to set the disk operation (read, write)
REG_SECTOR             EQU $604C ** register to set the sector of the operation
DISKOP_SECT_READ       EQU $02   ** equate for the read operation, to use with the REG_DISKOP register
** ----------------------------------------------------------------------------------------------------------

        ORG     $6200                   * load address of the bootsector, cannot be changed
        SETDP   $60                     

BEGIN    
        LDA #$60                        * to reduce the size of the generated binary, we use addresses
        TFR A,DP                        * with DP set to $60

        LDS #$A000                      * position of the S stack, A000 is not included.

        LDX     #TARGET_ADDR            * load address of the data
        STX     <REG_TARGET_ADDR        * force 1-byte addressing, because DP is set to $60 

        LDA     #DISKOP_SECT_READ       * read operation        
        STA     <REG_DISKOP             * force 1-byte addressing, because DP is set to $60

        LDB     #START_SECTOR
        STB     <REG_SECTOR             * force 1-byte addressing, because DP is set to $60
        LDA     #NB_READ_SECTORS        * A is our counter, it will be decremented.

* READ_SECTOR_LOOP                
!       JSR     DKCO                    * load the sector
        BCS     END                     * test the carry flag if an error occurred, if so, we leave
        INC     <REG_TARGET_ADDR        * next 256 bytes for the buffer address. We increment the high byte of the address, 6300 becomes 6400, etc.
        INC     <REG_SECTOR             * increment the sector to read
        DECA                            * decrement A
        BNE     <                       * loop if we did not read everything    
        JSR     TARGET_ADDR             * everything is loaded, jump to the load address defined by TARGET_ADDR
!      
END     JMP [$FFFE]                     * reset TO8, if we ever reach this line, something went wrong :)
```

We compile this program with lwasm:

```bash
$ lwasm --6809 --raw bootsector.asm --output=bootsector.raw --list=bootsector.lst
```

After compiling, we can see the generated raw code:

```
6200                  (   bootsector.asm):00030         BEGIN    
6200 8660             (   bootsector.asm):00031                 LDA #$60                        * to reduce the size of the generated binary, we use addresses
6202 1F8B             (   bootsector.asm):00032                 TFR A,DP                        * with DP set to $60
                      (   bootsector.asm):00033         
6204 10CEA000         (   bootsector.asm):00034                 LDS #$A000                      * position of the S stack, A000 is not included.
                      (   bootsector.asm):00035         
6208 8E6300           (   bootsector.asm):00036                 LDX     #TARGET_ADDR            * load address of the data
620B 9F4F             (   bootsector.asm):00037                 STX     <REG_TARGET_ADDR        * force 1-byte addressing, because DP is set to $60 
                      (   bootsector.asm):00038         
620D 8602             (   bootsector.asm):00039                 LDA     #DISKOP_SECT_READ       * read operation        
620F 9748             (   bootsector.asm):00040                 STA     <REG_DISKOP             * force 1-byte addressing, because DP is set to $60
                      (   bootsector.asm):00041         
6211 C602             (   bootsector.asm):00042                 LDB     #START_SECTOR
6213 D74C             (   bootsector.asm):00043                 STB     <REG_SECTOR             * force 1-byte addressing, because DP is set to $60
6215 8602             (   bootsector.asm):00044                 LDA     #NB_READ_SECTORS        * A is our counter, it will be decremented.
                      (   bootsector.asm):00045         
                      (   bootsector.asm):00046         * READ_SECTOR_LOOP                
6217 BDE82A           (   bootsector.asm):00047         !       JSR     DKCO                    * load the sector
621A 250A             (   bootsector.asm):00048                 BCS     END                     * test the carry flag if an error occurred, if so, we leave
621C 0C4F             (   bootsector.asm):00049                 INC     <REG_TARGET_ADDR        * next 256 bytes for the buffer address. We increment the high byte of the address, 6300 becomes 6400, etc.
621E 0C4C             (   bootsector.asm):00050                 INC     <REG_SECTOR             * increment the sector to read
6220 4A               (   bootsector.asm):00051                 DECA                            * decrement A
6221 26F4             (   bootsector.asm):00052                 BNE     <                       * loop if we did not read everything    
6223 BD6300           (   bootsector.asm):00053                 JSR     TARGET_ADDR             * everything is loaded, jump to the load address defined by TARGET_ADDR
                      (   bootsector.asm):00054         !      
6226 6E9FFFFE         (   bootsector.asm):00055         END     JMP [$FFFE]                     * reset TO8, if we ever reach this line, something went wrong :)
```

and in "pure" binary, it gives this:

```bash
$ hexdump -C bootsector.raw
00000000  86 60 1f 8b 10 ce a0 00  8e 63 00 9f 4f 86 02 97  |.`.......c..O...|
00000010  48 c6 02 d7 4c 86 02 bd  e8 2a 25 0a 0c 4f 0c 4c  |H...L....*%..O.L|
00000020  4a 26 f4 bd 63 00 6e 9f  ff fe                    |J&..c.n...|
``` 

The generated file is only 42 bytes long, which will fit without any problem in the 120 bytes "offered" by the bootsector before the signature.

### Transformation into two's complement

All the bytes of our program must be transformed into their two's complement, as explained earlier.

To do this, I'm going to write a small Groovy script in Java. Yes, Java can do scripting too, especially thanks to Groovy! There is not only Python in life, there is Java too.

To install Groovy, I first installed [SDKMan](https://sdkman.io/install) and then ran the command `$ sdk install groovy`.
In 2 command lines, I get a very advanced scripting language, close to Java.

script: `convert.groovy`

```groovy
import java.nio.file.*

def bootSectorFileName = args[0]
def bootSectorConverted = args[1]
println "Converting $bootSectorFileName into $bootSectorConverted (2 complement)"

def bootsectorRaw = Paths.get(bootSectorFileName).bytes
printf "INPUT    : %s (%s) %n", bootsectorRaw.encodeHex().toString().toUpperCase(),bootSectorFileName
byte checksum = 0x55
bootsectorRaw.eachWithIndex{data,i -> bootsectorRaw[i] = ~data + 1
                                      checksum += data }
printf "OUTPUT   : %s (%s) %n", bootsectorRaw.encodeHex().toString().toUpperCase(),bootSectorConverted
printf "CHECKSUM : %02X %n",checksum
println "LENGTH   : $bootsectorRaw.length bytes"
Paths.get(bootSectorConverted).bytes = bootsectorRaw
println "Converted file ($bootSectorConverted) is written."
```

> Groovy looks really nice!

Then you just have to run the converter on the `bootsector.raw` file, specifying the output file `bootsector.conv`

```bash
$ groovy convert.groovy bootsector.raw bootsector.conv
Converting bootsector.raw into bootsector.conv (2 complement)
INPUT    : 86601F8B10CEA0008E63009F4F86029748C602D74C8602BDE82A250A0C4F0C4C4A26F4BD63006E9FFFFE (bootsector.raw) 
OUTPUT   : 7AA0E175F0326000729D0061B17AFE69B83AFE29B47AFE4318D6DBF6F4B1F4B4B6DA0C439D0092610102 (bootsector.conv) 
CHECKSUM : 5B 
LENGTH   : 42 bytes
Converted file (bootsector.conv) is written.
```

The program also shows us the computed checksum `5B` of this first part, which we will use later.

And here is the resulting `bootsector.conv` file:

```bash
$ hexdump -C bootsector.conv 
00000000  7a a0 e1 75 f0 32 60 00  72 9d 00 61 b1 7a fe 69  |z..u.2`.r..a.z.i|
00000010  b8 3a fe 29 b4 7a fe 43  18 d6 db f6 f4 b1 f4 b4  |.:.).z.C........|
00000020  b6 da 0c 43 9d 00 92 61  01 02                    |...C...a..|
```
### Finalizing the 256 bytes of the bootsector

To get the complete bootsector, we have to add to the `bootsector.conv` file:

1. the `BASIC2` signature at offset 120
2. the checksum added to the checksum of the signature (`$6C`) at offset 127

I'm going to do this with yet another GROOVY script:

```java
import java.nio.file.*

// Usage example : groovy create-full-bootsector.groovy bootsector.conv fullbootsector.raw 5B
//
// note : 5B is the hexadecimal value of the checksum returned by the "convert.groovy" script

def convertedBootSectorFileName = args[0] 
def fullBootSectorFileName = args[1]
def checkSum = args[2].decodeHex()[0]

println "Creating full bootsector, input : $convertedBootSectorFileName, $fullBootSectorFileName, ${String.format('%02X',checkSum)}"

// create the blank bootsector
byte[] fullBootSector = new byte[256]

// read the bootsector code, previously converted to two's complement.
def bootsectorConv = Paths.get(convertedBootSectorFileName).bytes

// copy the bytes of the bootsector code
System.arraycopy(bootsectorConv,0,fullBootSector,0, bootsectorConv.length)

// insert the signature in the bootsector at offset 120
byte[] signature = "BASIC2".bytes // signature : "BASIC2"
System.arraycopy(signature,0,fullBootSector,120, signature.length)

// add the checksum of the program part, given as parameter, to the checksum of the signature 0x6C
// all of this at offset 127
fullBootSector[127] = checkSum + 0x6C

// the full bootsector is ready in memory, we write it into the file given as parameter.
// Groovy really helps us for this task here!
Paths.get(fullBootSectorFileName).bytes = fullBootSector

println "Ok, CHECKSUM = ${String.format('%02X', fullBootSector[127])}"
```

and I run it:

```bash
$ groovy create-full-bootsector.groovy bootsector.conv fullbootsector.raw 5B
Creating full bootsector, input : bootsector.conv, fullbootsector.raw, 5D
Ok, CHECKSUM = C7
```

and here is the content of the `fullbootsector.raw` file which has just been created:

```bash
$ hexdump -C fullbootsector.raw 
00000000  7a a0 e1 75 f0 32 60 00  72 9d 00 61 b1 7a fe 69  |z..u.2`.r..a.z.i|
00000010  b8 3a fe 29 b4 7a fe 43  18 d6 db f6 f4 b1 f4 b4  |.:.).z.C........|
00000020  b6 da 0c 43 9d 00 92 61  01 02 00 00 00 00 00 00  |...C...a........|
00000030  00 00 00 00 00 00 00 00  00 00 00 00 00 00 00 00  |................|
*
00000070  00 00 00 00 00 00 00 00  42 41 53 49 43 32 00 c7  |........BASIC2..|
00000080  00 00 00 00 00 00 00 00  00 00 00 00 00 00 00 00  |................|
*
00000100
```

The `BASIC2` signature has been inserted at offset 120, as well as the checksum `C7` at offset 127.
The rest of the bootsector is all zeros.

The bootsector is now complete. Let's move on to the "real" small program that it will load and launch.

## Making the program launched by the bootsector

Big inspiration, I'm going to make a small, advanced "Hello world!" as a tribute to the movie *[WarGames](https://en.wikipedia.org/wiki/WarGames)*.

```
*************************************************************
* EQUATES
*************************************************************
GETCH         EQU $E806	  * routine getchar
KEY_ENTER     EQU $0D 	  * enter key
PUTC          EQU $E803   * routine PUTC
SET_PALETTE   EQU $EC00   * routine setpalette 
*************************************************************

    ORG $6300

DEBUT 
    PSHU Y,X,A

    * set palette color 1 to CYAN (FF0)
    LDA #$01
    LDX #$FFF0
    LDY #$0FF0
    JSR SET_PALETTE

    * display initialization
    LDX #INIT
    BSR PRINT_STRING

    * print the text
    LDX #MESSAGE
    BSR PRINT_STRING_WITH_EFFECT

    * wait for the keyboard
    BSR KEY_ECHO 

    PULU A,X,Y
FIN    
    JMP [$FFFE]     * reset TO8


********************************************************
* Routine : PRINT_STRING
* Prints a string
* X contains the address of the string, terminated by a $00
* Usage : LDX #STRING
*         BSR PRINT_STRING
********************************************************
PRINT_STRING
    PSHU B
!                   * loop start
    LDB ,X+         
    BEQ >           * if it is 0 we exit the loop
    JSR PUTC

    CMPB #$0A       * if it is a carriage return, we add a new line.
    BNE <           * otherwise we iterate again  
    LDB #$0D
    JSR PUTC
    BRA <
!                  * loop end      
    PULU B
    RTS
********************************************************  

PRINT_STRING_WITH_EFFECT
    PSHU B
!                   * loop start
    
WAIT_VBL_00                
    TST $E7E7              * the beam is not in the screen
    BPL WAIT_VBL_00        * loop while the bit is 0
WAIT_VBL_01
    TST $E7E7              * the beam is in the screen
    BMI WAIT_VBL_01        * loop while the bit is 1

    LDB #$7F    * square cursor
    JSR PUTC    
    LDB #$07    * BEEP
    JSR PUTC
    LDB #$08    * move back one step (to overwrite it later)
    JSR PUTC  
    LDB #$20    * erase the cursor with a space
    JSR PUTC
    LDB #$08    * move back one step 
    JSR PUTC
        
    LDB ,X+         * load the character to print       
    BEQ >           * if it is 0 we exit the loop
    JSR PUTC



    CMPB #$0A       * if it is a carriage return, we add a new line.
    BNE <           * otherwise we iterate again  
    LDB #$0D
    JSR PUTC
    BRA <
!                  * loop end      
    PULU B
    RTS
********************************************************  


********************************************************
* Routine : KEY_ECHO
* Displays a cursor and every typed key
* until the KEY code (equate) is met
* Usage : BSR KEY_ECHO
********************************************************
KEY_ECHO  
    PSHU B
!
    LDB #$7F    * square cursor
    JSR PUTC    
    LDB #$08    * move back one step (to overwrite it later)
    JSR PUTC  
    JSR GETCH   * wait for a key, B contains the typed character
    CMPB #KEY_ENTER    * is it the exit character?
    BEQ >      
    JSR PUTC    * print it if it was not the exit character        
    BRA <
!  
    PULU B
    RTS  
********************************************************


**************************************************************************************
* DATA
**************************************************************************************
INIT
    FCB $1B,$5B                  * switch to 80 columns mode. Yes PUTC can do that
    FCB $1B,$41,$1B,$50,$1B,$60  * screen 1,0,0
    FCB $11,$0C,$00              * hide the cursor, clear the screen 
**************************************************************************************    

**************************************************************************************    
MESSAGE                         
    INCLUDEBIN "message.raw"     * the message is in binary on purpose
                                 * just to keep a little surprise
    END   
```

and the `message.raw` file:

```
$ hexdump -C message.raw
00000000  5b 43 50 45 31 37 30 34  54 4b 53 5d 0a 0a 47 52  |[CPE1704TKS]..GR|
00000010  45 45 54 49 4e 47 53 20  50 52 4f 46 45 53 53 4f  |EETINGS PROFESSO|
00000020  52 20 46 41 4c 4b 45 4e  0a 0a 3e 20 48 45 4c 4c  |R FALKEN..> HELL|
00000030  4f 0a 0a 41 20 53 54 52  41 4e 47 45 20 47 41 4d  |O..A STRANGE GAM|
00000040  45 2e 0a 54 48 45 20 4f  4e 4c 59 20 57 49 4e 4e  |E..THE ONLY WINN|
00000050  49 4e 47 20 4d 4f 56 45  20 49 53 0a 4e 4f 54 20  |ING MOVE IS.NOT |
00000060  54 4f 20 50 4c 41 59 2e  0a 0a 48 4f 57 20 41 42  |TO PLAY...HOW AB|
00000070  4f 55 54 20 41 20 4e 49  43 45 20 47 41 4d 45 20  |OUT A NICE GAME |
00000080  4f 46 20 43 48 45 53 53  3f 0a 0a 3e 20 00        |OF CHESS?..> .|
```

We compile it in RAW mode (indeed, the BIN format does not fit, because the program will be put directly in sectors 2 and 3).

```bash
$ lwasm --6809 --raw bootprog.asm --output=bootprog.raw --list=bootprog.lst
```

and we get the `bootprog.raw` file:

```bash
$ hexdump -C bootprog.raw 
00000000  36 32 86 01 8e ff f0 10  8e 0f f0 bd ec 00 8e 63  |62.............c|
00000010  8c 8d 0d 8e 63 97 8d 1f  8d 57 37 32 6e 9f ff fe  |....c....W72n...|
00000020  36 04 e6 80 27 0e bd e8  03 c1 0a 26 f5 c6 0d bd  |6...'......&....|
00000030  e8 03 20 ee 37 04 39 36  04 7d e7 e7 2a fb 7d e7  |.. .7.96.}..*.}.|
00000040  e7 2b fb c6 7f bd e8 03  c6 07 bd e8 03 c6 08 bd  |.+..............|
00000050  e8 03 c6 20 bd e8 03 c6  08 bd e8 03 e6 80 27 0e  |... ..........'.|
00000060  bd e8 03 c1 0a 26 d2 c6  0d bd e8 03 20 cb 37 04  |.....&...... .7.|
00000070  39 36 04 c6 7f bd e8 03  c6 08 bd e8 03 bd e8 06  |96..............|
00000080  c1 0d 27 05 bd e8 03 20  ea 37 04 39 1b 5b 1b 41  |..'.... .7.9.[.A|
00000090  1b 50 1b 60 11 0c 00 5b  43 50 45 31 37 30 34 54  |.P.`...[CPE1704T|
000000a0  4b 53 5d 0a 0a 47 52 45  45 54 49 4e 47 53 20 50  |KS]..GREETINGS P|
000000b0  52 4f 46 45 53 53 4f 52  20 46 41 4c 4b 45 4e 0a  |ROFESSOR FALKEN.|
000000c0  0a 3e 20 48 45 4c 4c 4f  0a 0a 41 20 53 54 52 41  |.> HELLO..A STRA|
000000d0  4e 47 45 20 47 41 4d 45  2e 0a 54 48 45 20 4f 4e  |NGE GAME..THE ON|
000000e0  4c 59 20 57 49 4e 4e 49  4e 47 20 4d 4f 56 45 20  |LY WINNING MOVE |
000000f0  49 53 0a 4e 4f 54 20 54  4f 20 50 4c 41 59 2e 0a  |IS.NOT TO PLAY..|
00000100  0a 48 4f 57 20 41 42 4f  55 54 20 41 20 4e 49 43  |.HOW ABOUT A NIC|
00000110  45 20 47 41 4d 45 20 4f  46 20 43 48 45 53 53 3f  |E GAME OF CHESS?|
00000120  0a 0a 3e 20 00                                    |..> .|
```



## Generating a floppy disk image

Now we have to put all this on a `.fd` floppy disk image, which an emulator like DCMOTO or THEODORE can read.

A `.fd` image is simply a "flat" binary file with the same structure as a floppy disk, in a sequential way. As a floppy disk contains 2 sides of 80 tracks made of 16 sectors each, each sector being 256 bytes, the `.fd` file will have a size of `2 x 80 x 16 x 256 = 655360` bytes.

The idea is to make a small Groovy script, because we like this little scripting language a lot now, which:

1. takes the name of the file representing the complete bootsector, and puts it in sector 1 of track 0 of side 0.
2. takes the name of the file of the real program, launched by the *bootsector* program, and puts it in sectors 2 and 3 of track 0 of side 0.
3. takes the name of the `.fd` file to generate.

Here is this script:

```java
import java.nio.file.*

// Usage example : groovy create-disk.groovy fullbootsector.raw bootprog.raw boot-demo.fd

def fullBootSectorFileName = args[0]
def realProgramFileName = args[1]
def fdImageFileName = args[2]

println "Creating FD Image. Input : $fullBootSectorFileName, $realProgramFileName, $fdImageFileName"

// create the blank double-sided floppy disk in memory
def DISK_SIZE = 2 * 80 * 16 * 256
byte[] fdImage = new byte[DISK_SIZE]

// read the bootsector code, previously converted to two's complement.
def fullBootSector = Paths.get(fullBootSectorFileName).bytes
def realProgram = Paths.get(realProgramFileName).bytes

print "Copying bootsector code ..... "
System.arraycopy(fullBootSector,0,fdImage,0, fullBootSector.length) // first sector == Offset 0
println "[OK]"

print "Copying real program code ... "
System.arraycopy(realProgram,0,fdImage,256, realProgram.length)  // 2nd sector == Offset 256
println "[OK]"

// The FD image is done, we write it, Groovy really helps us for this task here!
Paths.get(fdImageFileName).bytes = fdImage

println "Ok, FD image generated! You can run it with your prefered emulator."
```

Running the script:

```bash
$ groovy create-disk.groovy fullbootsector.raw bootprog.raw boot-demo.fd
Creating FD Image. Input : fullbootsector.raw, bootprog.raw, boot-demo.fd
Copying bootsector code ..... [OK]
Copying real program code ... [OK]
Ok, FD image generated! You can run it with your prefered emulator.
```

We can check the content of the floppy disk:

```bash
$ hexdump -C boot-demo.fd 
00000000  7a a0 e1 75 f0 32 60 00  72 9d 00 61 b1 7a fe 69  |z..u.2`.r..a.z.i|
00000010  b8 3a fe 29 b4 7a fe 43  18 d6 db f6 f4 b1 f4 b4  |.:.).z.C........|
00000020  b6 da 0c 43 9d 00 92 61  01 02 00 00 00 00 00 00  |...C...a........|
00000030  00 00 00 00 00 00 00 00  00 00 00 00 00 00 00 00  |................|
*
00000070  00 00 00 00 00 00 00 00  42 41 53 49 43 32 00 c7  |........BASIC2..|
00000080  00 00 00 00 00 00 00 00  00 00 00 00 00 00 00 00  |................|
*
00000100  36 32 86 01 8e ff f0 10  8e 0f f0 bd ec 00 8e 63  |62.............c|
00000110  8c 8d 0d 8e 63 97 8d 1f  8d 57 37 32 6e 9f ff fe  |....c....W72n...|
00000120  36 04 e6 80 27 0e bd e8  03 c1 0a 26 f5 c6 0d bd  |6...'......&....|
00000130  e8 03 20 ee 37 04 39 36  04 7d e7 e7 2a fb 7d e7  |.. .7.96.}..*.}.|
00000140  e7 2b fb c6 7f bd e8 03  c6 07 bd e8 03 c6 08 bd  |.+..............|
00000150  e8 03 c6 20 bd e8 03 c6  08 bd e8 03 e6 80 27 0e  |... ..........'.|
00000160  bd e8 03 c1 0a 26 d2 c6  0d bd e8 03 20 cb 37 04  |.....&...... .7.|
00000170  39 36 04 c6 7f bd e8 03  c6 08 bd e8 03 bd e8 06  |96..............|
00000180  c1 0d 27 05 bd e8 03 20  ea 37 04 39 1b 5b 1b 41  |..'.... .7.9.[.A|
00000190  1b 50 1b 60 11 0c 00 5b  43 50 45 31 37 30 34 54  |.P.`...[CPE1704T|
000001a0  4b 53 5d 0a 0a 47 52 45  45 54 49 4e 47 53 20 50  |KS]..GREETINGS P|
000001b0  52 4f 46 45 53 53 4f 52  20 46 41 4c 4b 45 4e 0a  |ROFESSOR FALKEN.|
000001c0  0a 3e 20 48 45 4c 4c 4f  0a 0a 41 20 53 54 52 41  |.> HELLO..A STRA|
000001d0  4e 47 45 20 47 41 4d 45  2e 0a 54 48 45 20 4f 4e  |NGE GAME..THE ON|
000001e0  4c 59 20 57 49 4e 4e 49  4e 47 20 4d 4f 56 45 20  |LY WINNING MOVE |
000001f0  49 53 0a 4e 4f 54 20 54  4f 20 50 4c 41 59 2e 0a  |IS.NOT TO PLAY..|
00000200  0a 48 4f 57 20 41 42 4f  55 54 20 41 20 4e 49 43  |.HOW ABOUT A NIC|
00000210  45 20 47 41 4d 45 20 4f  46 20 43 48 45 53 53 3f  |E GAME OF CHESS?|
00000220  0a 0a 3e 20 00 00 00 00  00 00 00 00 00 00 00 00  |..> ............|
00000230  00 00 00 00 00 00 00 00  00 00 00 00 00 00 00 00  |................|
*
```

The FD image is now ready to be run in an emulator:

## Running in an emulator

To run the file, I could use DCMOTO, but I'm going to do it with the [fork of the THEODORE core](https://github.com/wide-dot/theodore), from the [WIDE-DOT]() group (which I humbly belong to, alongside BENTOC and ADNZ) for RETROARCH.

Beforehand, I installed RETROARCH and got the THEODORE core with the following commands 

1. `$ sudo add-apt-repository ppa:libretro/stable && sudo apt-get update && sudo apt-get install retroarch`
2. `$ git clone https://github.com/wide-dot/theodore.git`

The core is located in the `dist` directory 

```bash
~/github/wide-dot/theodore $ tree dist
dist
├── arm7
│   └── theodore_libretro.so
├── linux
│   └── theodore_libretro.so
├── macos
│   └── theodore_libretro.dylib
└── win
    └── theodore_libretro.dll
```

On my Linux, I'm going to use the core `~/github/wide-dot/theodore/dist/linux/theodore_libretro.so` this way, launching the `boot-demo.fd` file:

```bash
$ retroarch -L ~/github/wide-dot/theodore/dist/linux/theodore_libretro.so boot-demo.fd
```

Then the emulator opens in TO8 mode:

![Theodore Capture 01](/images/6809-thomson-to8-bootsector/theodore-01.png)

And after typing `1` or `2` or `B` or `C`, the bootsector is loaded, then the program, and it runs!

![Theodore Capture 01](/images/6809-thomson-to8-bootsector/theodore-02.png)

## Conclusion and thanks

To conclude this small article, the key point is really the transformation into two's complement of a part of the bootsector code, as well as the computation of the checksum. The rest is fairly trivial, fortunately.

In this article, I proposed a set of Groovy scripts to do each task one after the other, for teaching purposes. I could, of course, have grouped everything in a single, more compact script, but it would have been less accessible in my opinion.

I would like to warmly thank Bentoc for the elements about generating a bootsector, as well as Sam for the explanations
given on [logicielsmoto.com](http://www.logicielsmoto.com/home.php)! Thank you for keeping our "little" THOMSON passion alive and 
for sharing your knowledge!

This way, I could contribute to the game **[Pacman 40th Anniversary](https://www.oxustudio.com/pacman/)** made by ADNZ, by coding the loading of all the BIN files of the game through the *bootsector*, with loading routines improved compared to the BASIC `LOADM`, using some routines of the extra-monitor.

A big thank you also to Rodrik and his channel [Rodrik Studio](https://www.youtube.com/c/rodrikstudio), which regularly puts forward our old computers that we love so much!

## Links

- DCMOTO by Daniel Coulom: <http://dcmoto.free.fr/>
- THEODORE fork by WIDE-DOT: <https://github.com/wide-dot/theodore>
- WIDE-DOT website: <https://www.wide-dot.com/>
- Rodrik Studio: <https://www.youtube.com/c/rodrikstudio>
