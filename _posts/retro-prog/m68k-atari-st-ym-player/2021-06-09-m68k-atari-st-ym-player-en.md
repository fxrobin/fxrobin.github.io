---
layout: post
title: "Atari ST: YM routines with the Timer A"
subtitle: "A tutorial in C and Assembly to play chiptunes."
logo: sound.gif
category: retro
tags: [Retro, Assembly, Atari]
lang: en
ref: m68k-atari-st-ym-player
permalink: /en/m68k-atari-st-ym-player/
---

<div class="intro" markdown='1'>

I made your mouth water, in my previous article about [interactions between C and Assembly](/en/m68k-atari-st-assembly-and-c/), by announcing that it would be used to play music on the audio processor of the Atari ST, the YAMAHA-2149 (YM-2149): *here we are*!

In this tutorial, we will see:

- some fundamental concepts about producing sound with the YM-2149;
- how to interact with the YM-2149 in Assembly and in C;
- the structure of YM files, mainly `YM2!` and `YM3!`;
- some theory about the Timers of the Atari ST;
- playing the sound, by interruption, with a `Timer A` routine;
- and finally some details like, for example, reading a specific key of the keyboard.

This tutorial will mix C and Assembly depending on the tasks to achieve:

- reading the music file and displaying things on the screen will be done in **C**;
- the sound playing routine will be done in **Assembly** and triggered by the Timer A.

Icing on the cake, I will also give you a complete implementation, in C only.

You can get the whole source code on my [dedicated repository on github](https://github.com/fxrobin/atari-st-stuffs/tree/main/ym_player).

Hold on tight, let's go!

![Rocket Launch](https://media.giphy.com/media/h4NlRPJCQAXOto7E4g/giphy.gif){:.fakescreen}


</div>
<!--excerpt-->

## Prerequisites

For this tutorial, you will need:

- the M68K compiler `vasm`
- the C cross-compiler `m68k-atari-mint-gcc`

Please refer to my articles about:
- the [interactions between C and Assembly](/en/m68k-atari-st-assembly-and-c/)
- the [configuration of `vasm`](/en/m68k-atari-st-assembly-linux/)
- the [configuration of `m68k-atari-mint-gcc`](/c-programming-for-atari-st-with-linux/)

The tools are ready.

## Preamble

Before getting to the heart of the matter, I want to make it clear that before writing this tutorial and its examples, I knew nothing (but really nothing at all) about programming the YM-2149, nor about the advanced concepts of sound production.

I still had some memories from my physics classes:

- a sound is a wave that propagates in a medium (in our case, in the air);
- the **higher** the frequency of a repetitive sound, the more **high-pitched** the sound is;
- the **lower** the frequency of a repetitive sound, the more **low-pitched** the sound is;
- a sound can be produced by speakers by transforming an analog electric current into a movement of a membrane.

To sum up, I did *not know much*, so I hope this tutorial will help those who, like me, want to discover this world by programming the `YM-2149` of the Atari ST.

There are lots of technical documents on this subject, however they are not digestible at all when it comes to understanding the concepts related to sound, to sound production or to programming the `YM-2149`. I found these technical documents useful from the moment I understood the concepts, that is to say: "not at the beginning".

Also, when you browse specialized forums, you get the painful feeling that everybody there masters the dedicated vocabulary, and it makes the immersion even harder. Indeed, all the coders there seem to have been part of the "demo scene" for years, which is not surprising either when you remember that the Atari ST is more than 35 years old.

So, without pretension, I hope I can give you a leg up, without drowning you in technical terms. The goal is to play a music file in the popular and widespread **YM** format, to finally get this, just to keep you in suspense:

{%include video.html youtube-id="D1rf20psS1o"  size="normal" %}

You still need some basics in C and in M68K Assembly: I won't explain what a `DEFINE` and pointers are in C, or what a `DBRA` is in Assembly.

## Producing sound on the YM-2149

The YM-2149 chip is a __PSG__. You can put away your "blue and red" scarves, it's not a famous football club, but a __Programable Sound Generator__. 

You can find this kind of chip in various arcade machines, the Commodore 64, the Amstrad CPC, the MSX, etc. and in our beautiful Atari ST. I will use the terms __YM-2149__ and __PSG__ interchangeably in this tutorial. You can also find the term __SSG__ (Software-Controlled Sound Generator), in particular in the [official documentation](http://www.ym2149.com/ym2149.pdf).

Historically, the YM-2149 is a clone of the __AY-3-8910__ but it has an output volume control with 32 levels instead of 16.

The YM-2149 of the Atari ST runs at 2 Mhz. It can produce:

- __square waves__, whose basic characteristics I will describe a bit later, this generator is sometimes also called *buzzer*, 
- __noise__: pseudo-random waves, 
- __envelopes__, to produce some attenuation on the amplitude (volume) of the sound. 

There are 3 distinct output channels which can take as a source either one of the 3 square wave generators or a noise generator, with specific configurations for each of the 3 channels.

About the constraints (not exhaustive):

- There can be only one envelope at a given time, but it can be applied to any channel, or even to several channels at the same time, whatever their source (square waves or noise);
- There can be only one noise generator, on one of the 3 channels.

The PSG has a __mixer__ which lets you specify which channels are merged on the __analog mono__ output. Unless you do a bit of electronic tinkering, the output of the chip will be mono: stereo is only on the STE, with other components (the famous DMA).

Finally, the PSG has a 5-bit digital/analog converter (32 levels) which transforms all of this into an analog electric signal to be sent to speakers, that is to say, by default, the sound output of the cable to the monitor.

To simplify as much as possible (and the experts of the domain will forgive me), the 3 *square wave* generators and the envelope generator will produce, roughly, the melodies and the bass, while the noise generator will simulate drum elements like the bass drum or the snare drum, or various sound effects.

This tutorial does not aim to teach you the basics of music or music composition. We will leave this rich and complex domain to musicians. Not everybody has the talent of Jean-Michel Jarre, of [Mad Max](https://en.wikipedia.org/wiki/Jochen_Hippel), of [David Whittaker](https://en.wikipedia.org/wiki/David_Whittaker_(video_game_composer)) or even of David Guetta (well, in the case of David G., ...).

However, here is what a __square wave__ of 440 Hz (A on the 3rd octave) looks like, visually and for the pleasure of your ears:
 
{%include video.html youtube-id="1W_uV-p-7_k"  size="normal" %}

The envelopes supported by the YM-2149 can, for example, make saw teeth:

{%include video.html youtube-id="IctmUIHdb00"  size="normal" %}

Or triangles:

{%include video.html youtube-id="NaoHFZXDN5g"  size="normal" %}

And by combining all of this, and above all with a lot of talent, you get this:

{%include video.html youtube-id="dTtF1ien42w"  size="normal" %}

Or this:

{%include video.html youtube-id="IyS9mk3Q3So"  size="normal" %}

In this last example, notice the use of the __digidrum__ principle, not covered by this tutorial, which, when using high refresh frequencies of the PSG (above 50 Hz), allows to play digital samples (*digits*) and so to reproduce some sounds more faithfully, generally drums, hence the name **digidrum**.

## Interacting with the YM-2149

The chip has 16 registers, named like this: __R0, R1, R2, R3, etc..., R15__

These 16 registers are accessible through address mapping, so like regular memory.

Only the __first 14 registers__ are interesting for us when it comes to producing sound.

However, and this is the particularity, __the PSG registers are not accessible simultaneously__, but only
through 2 memory addresses:

- `$FF8800`: register selector and reading of the current value.
- `$FF8802`: writing a value into the previously selected register.

To assign a value to one of the 14 registers of the YM-2149, you have to write the number of the wanted
register at the address `$FF8800` then the value you want to assign at the address `$FF8802`.

As this tutorial is not meant to teach you how to compose music, I won't go into the details
of the values each register can take, nor what they are used for. The official documentation of the YM-2149
gives all of this, but it is not necessary for the rest of this tutorial.

However, to give you a little "basis" about how it works, here is a small C program
which plays `DO RE MI FA SOL LA SI` on the 3rd octave, followed by its source code.

{%include video.html youtube-id="R2f5o6e7YPQ"  size="normal" %}

So the principle is to send the different frequencies matching each note for 1 second, then to go to the next note.

Before being sent to the PSG, the frequency of the wanted note must go through a small conversion to become the parameter expected by the *square wave* generator.
This conversion is described in the YM-2149 documentation and I copied it in the source code below.

As this parameter is coded on 12 bits, it will be sent to R0 and R1, which are in charge of the frequency setting on channel A.
- in R0, I put the 8 low-order bits of the parameter;
- in R1, I put the 4 remaining high-order bits. 

Which gives 12 useful bits in the end.

> For your information, R2 and R3 offer the same mechanism but for channel B, while R4 and R5 take care of channel C.

Then you have to activate the "mixer" on channel A and set the volume of channel A to the maximum. 

> Note: don't forget to switch everything off before leaving the program.

You can also find the [source code of this program on Github](https://github.com/fxrobin/atari-st-stuffs/tree/main/simple_ym_2149).

```c
/**
 * Simple YM-2149 Demo
 * Author : F.X. ROBIN
 * Site   : https://www.fxjavadevblog.fr
 * 
 * This program plays simple notes with the YM-2149 in order to demonstrate
 * the concept of sending commands to the chip.
 * 
 * */

#include <sys/types.h>
#include <stdio.h>
#include <mint/osbind.h>

#define DIVIDER_LINE "----------------------------------------"
#define print_screen(string) puts(string "\r\n")
#define print_divider_line() puts(DIVIDER_LINE "\r")

#define array_size(array) sizeof array / sizeof *array

#define PSG_REGISTER_INDEX_ADDRESS (__uint8_t *)0xFF8800
#define PSG_REGISTER_DATA_ADDRESS  (__uint8_t *)0xFF8802
#define PSG_R0_TONE_A_PITCH_LOW_BYTE  0
#define PSG_R1_TONE_A_PITCH_HIGH_BYTE 1
#define PSG_R7_MIXER_MODE 7
#define PSG_R8_VOLUME_CHANNEL_A 8

#define PSG_CLOCK 2000000 // Hz
#define TONE_DIVIDER 16   // divider for tone generator : 16
#define VBL 50            // Hz (Lazy / Lame. I could check the $FF820A instead)

// English notation. Note + Natural Frequency in Hz
#define NOTE_C 264 // DO
#define NOTE_D 297 // RE
#define NOTE_E 330 // MI
#define NOTE_F 352 // FA
#define NOTE_G 396 // SOL
#define NOTE_A 440 // LA
#define NOTE_B 495 // SI

/**
 * writes a byte at the specified register of the PSG.
 * Note: function is "static inline" in order to avoid stack usage and optimize function calls
 * */
static inline void write_PSG(__uint8_t registerIndex, __uint8_t registerValue)
{
    (*PSG_REGISTER_INDEX_ADDRESS) = registerIndex;
    (*PSG_REGISTER_DATA_ADDRESS) = registerValue;
}

/**
 * waits for a specific amont of seconds. (based on Vsync() and VBL).
 * Note: function is "static inline" in order to avoid stack usage and optimize function calls
 * */
static inline void wait(__uint8_t seconds)
{
    for (int i = 0; i < VBL * seconds; i++)
    {
        Vsync();
    }
}

/**
 * Main program, executed in supervisor mode.
 * */
void run()
{
    print_screen("-=| Simple YM-2149 DEMO |=-");
    print_screen("http://www.fxjavadevblog.fr");
    print_divider_line();

    int notes[7] = {NOTE_C, NOTE_D, NOTE_E, NOTE_F, NOTE_G, NOTE_A, NOTE_B};

    write_PSG(PSG_R7_MIXER_MODE, 0b00111110);       // activate (0) only Tone on channel A, yes activation is 0 !
    write_PSG(PSG_R8_VOLUME_CHANNEL_A, 0b00001111); // max volume on channel A

    int toneModifier = PSG_CLOCK / TONE_DIVIDER;

    for (int i = 0; i < array_size(notes); i++)
    {
        // note[i] must be converted. YM-2149 doc says : RealNoteFreq = (PSG_CLOCK) / (16 * value)
        // "value" reprensents the 12 bit oscillation frequency setting value (called TP in YM-2149 doc.)
        // so with simple maths : value = PSG_CLOCK divided by 16 then divided by note[i]
        // toneModifier = (PSG_CLOCK / TONE_DIVIDER) = (2 000 000 / 16) = 125 000
        __uint16_t value = toneModifier / notes[i]; // only 12 bits used in "value".

        // now write 12 bits value into R0 and R1
        write_PSG(PSG_R0_TONE_A_PITCH_LOW_BYTE, (__uint8_t)value);         // first 8 bits into R0. PSG_APITCHLOW = 0 (R0)
        write_PSG(PSG_R1_TONE_A_PITCH_HIGH_BYTE, (__uint8_t)(value >> 8)); // last 4 bits into R1, so let's ignore first 8 bits. PSG_APITCHHIGH = 1 (R1)

        printf("Playing : %d Hz\r\n", notes[i]);

        wait(1); // wait 1 seconds between each note
    }

    // shutdown volume and mixer

    write_PSG(PSG_R8_VOLUME_CHANNEL_A, 0b00000000); // volume channel A, OFF
    write_PSG(PSG_R7_MIXER_MODE, 0b00111111); // mixer, deactivate (1 !) all

    print_divider_line();
    print_screen("Finished");
    getchar();
}

/**
 * Turn me into god (supervisor mode), and launch "run" function.
 * This is needed for direct accessing the PSG register addresses.
 * */
int main(int argc, char *argv[])
{
    Supexec(&run);
}
```

> Note: waiting one second between each note uses the VBL. It's not the best approach, as you will see later.
> But I did not want to make this small example more complex, so it's fine.

So, if you want to change the value of the 14 registers "in one go", you have to do the following action **14 times**:

1. write into the register selector (`$FF8800`).
2. write the value into the `DATA WRITE` register (`$FF8802`).

It's a bit tedious, but with a loop it's simple, and **it will be necessary to play YM files**.

A small interesting curiosity: to get the value of one of the YM-2149 registers, you have to write the number
of the register into the selector, then read the current value at the same address (that is to say the address of the selector!).
This will be useful to display the content of the registers at a given time on the screen.

To sum up this section, __`$FF8800` and `$FF8802` are the only two memory addresses to interact with the 14 registers of the YM-2149__, 
and it will be enough to produce music!

## Structure of YM2 and YM3 files

Arnaud Carré is the inventor of a file format named ".YM". You will find the necessary information on his website, as well as *players* for
PC and various tools: <http://leonard.oxg.free.fr/ymformat.html>

The "YM" format had a lot of versions (from 1 to 6). In this tutorial, I will only talk about the YM2 and YM3 formats, which are almost equivalent.

To keep it simple, **these YM files are sequences of 14 bytes**, representing the capture (*dump*) of the 14 registers of the YM-2149, made, generally, 50 times per second (50 Hz).

This frequency is largely enough to get nice musics typical of our Atari ST, while leaving
enough CPU time to the 68000 to do something else than updating the "sound", like for example
animations on the screen, or computing the AI of the current game.

The "YM" format is generally compressed with the LZH algorithm, widespread on our machines. It needs few
resources to decompress and gives an interesting compression ratio on YM files, where data repeats a lot.

The file has a 4-byte header, where you find the characters `YM2!` or `YM3!`.
So the useful data, for this tutorial, starts after this header.

As said before, the data represents sequences of 14 bytes, to be sent to the 14 registers of the YM-2149. These sequences have to be sent at a regular pace, generally at a frequency of 50 times per second.

So, if you take the total size of the file, minus the 4 bytes of the header, and divide it by 14, you get the number of "music frames", that is to say how many blocks of 14 bytes are in the file.

If you then divide the number of "music frames" by 50 (50 times per second), you get the duration of the music, in seconds.

A small detail, but a very important one: in order to maximize the efficiency of the LZH compression algorithm, Arnaud Carré decided (and he was right) to first put all the values of register R0 for each music frame, then all the values of R1 for each music frame, etc. This is what we call an interleaved format.

So, to get the 14 bytes to put into the 14 registers at a given time, you have to pick them in memory at non-contiguous addresses, but easy to compute, only from the current music frame and the total number of music frames.

To understand this format, let's take an example: a decompressed YM file of 70004 bytes.

- After removing the 4 bytes of the header, it has 70000 bytes of data.
- There are 14 registers, so to get the number of "music frames": 70000 / 14 = 5000.
- So the file contains 5000 music frames (from 0 to 4999).
- Since we update the YM-2149 50 times per second with the content of the 14 registers included in 1 music frame, the music lasts 100 seconds: 5000 / 50 = 100, that is to say 1 minute and 40 seconds.  

The structure of the file in memory is the following:

For music frame 0:

- R0 is at offset 0, 
- R1 is at offset 5000, (offset of R0 + number of music frames)
- R2 is at offset 10000, (offset of R1 + number of music frames)
- R3 is at offset 15000, (offset of R2 + number of music frames)
- etc.

For music frame 1:

- R0 is at offset 1,
- R1 is at offset 5001, (offset of R0 + number of music frames)
- R2 is at offset 10001, (offset of R1 + number of music frames)
- R3 is at offset 15001, (offset of R2 + number of music frames)
- etc.

For music frame 2:

- R0 is at offset 2,
- R1 is at offset 5002, (offset of R0 + number of music frames)
- R2 is at offset 10002, (offset of R1 + number of music frames)
- R3 is at offset 15002, (offset of R2 + number of music frames)
- etc.

To sum up, here is the structure summarized with this diagram:

![Diagram](/images/m68k-atari-st-ym-player/schema-format-ym.png){: .fakescreen}

This format (YM2 or YM3) is quite simple in the end.

The problem the playing algorithm has to solve is the following:

- The buffer contains the first 5000 values for R0, then 5000 other values for R1... Reading the file is linear;
- For each "music frame", you have to send a "column" of 14 registers to the PSG, and not a row. So you will have to move around in memory to fetch the values located in the right columns (so at the right offsets).

> Note: we could imagine reading the file and rearranging it in memory, in order to have N series (music frames) of the 14 registers in a contiguous way. It would consume 
> memory during this transformation, but the structure in memory would be simpler. As a result, the playing algorithm would be simple and maybe faster: read a "packet" 
> of 14 contiguous bytes representing the 14 registers and send them to the PSG. However, you can only send 1 byte at a time, one after the other, and in any case you have to 
> read the interleaved data, so we won't implement this rearrangement because the gain is too small.

## Sound playing algorithm

The sound playing algorithm is quite simple, it fits in a few lines.

The principle is to fetch the values of the 14 registers in memory this way:

- Do not execute the routine if the *current music frame* counter is greater than or equal to the total number of *music frames*.
- Read the value of register R0 according to the *current music frame* (by simply shifting the address);
- Then, each value of each of the other registers (14 in total) must be fetched with an offset of the global number of *music frames*;
- For each fetched value, write at the addresses `$FF8800` and `$FF8802` to program the YM-2149;
- Finally, increment the *current music frame* counter and 

So, 3 global variables are enough:

- `musicData`: the memory address of the buffer representing the data, pointing to the first "useful" byte, that is to say **without** the `YM3!` or `YM2!` header
- `totalMusicFrames`: total number of *music frames* (14 bytes to send to the YM-2149), computed from the size of the file, minus the 4 bytes of the header.
- `currentMusicFrame`: current index of the *music frame* sent to the YM-2149. 

General algorithm (in a fictional pseudo language, which looks like BASIC)

```python
ADDRESS PSG_REGISTER_INDEX_ADDRESS = $FF8800
ADDRESS PSG_REGISTER_DATA_ADDRESS  = $FF8802

ADDRESS musicData = LOAD_FILE("my-music.ym") + 4 
INTEGER totalMusicFrames = (FILE_SIZE("my-music.ym")) - 4) / 14
INTEGER currentMusicFrame = 0

DO_AT_FREQUENCY(50)
    WHILE (currentMusicFrame < totalMusicFrames)
        ADDRESS bufferOffset = musicData + currentMusicFrame
        FOR BYTE registerIndex FROM 0 TO 13
            BYTE registerValue = PEEK (bufferOffset);
            POKE (PSG_REGISTER_INDEX_ADDRESS, registerIndex)
            POKE (PSG_REGISTER_DATA_ADDRESS, registerValue) 
            bufferOffset = bufferOffset + totalMusicFrames
        NEXT
        INCREMENT currentMusicFrame
    END_WHILE
END_DO_AT_FREQUENCY    
```        

Explanations of the fictional instructions:

| Instruction | Action | Comments   |
|----------------------------|--------|----------------|            
| `ADDRESS <name> = <value>`{:.nowrap} | Declares a variable of type "address" and assigns a value. | That is to say a pointer in memory. |            
| `INTEGER <name> = <value>`{:.nowrap} | Declares a variable of type "integer". | |
| `LOAD_FILE(<file>)`{:.nowrap} | Loads a file in memory and returns the address of the loaded data | Here, the address is shifted by 4 bytes to "skip" the "YM2!" or "YM3!" header. |
| `FILE_SIZE(<file>)`{:.nowrap} | Returns the size of the file. | Here, 4 bytes are removed from the size to deduce the number of "music frames" by dividing by 14. |
| `DO_AT_FREQUENCY(<freq>)`{:.nowrap} <br /> ... <br /> `END_DO_AT_FREQUENCY` | Executes a piece of code at a specific frequency. | Frequency in Hz |
| `WHILE (<condition>)`{:.nowrap} <br /> ... <br /> `END_WHILE` | Classically, repeats a piece of code while the condition is true. |  |
| `FOR <name> FROM <start> TO <end>`{:.nowrap}  <br /> ... <br /> `NEXT` | Repeats a piece of code by iterating over a number. | Here from 0 to 13 included |
| `PEEK(<address>)`{:.nowrap} | Returns the value of a byte located at a memory address. | If you use this instruction twice, you have to add the instruction `&COLEGRAM ;-)` .|  
| `POKE(<address>, <value>)`{:.nowrap}| Writes a byte at a given address. | A little thought for the golden age of the *Bible des Pokes*. |                  
| `INCREMENT <var>`{:.nowrap} | adds 1 to a numeric variable. | |

Here is the C translation of this algorithm (without the 50 Hz repetition instruction):

```c
if (currentMusicFrame < totalMusicFrames)
{
    __uint8_t *address = musicData + currentMusicFrame++;

    for (int i = 0; i < 14; i++)
    {
        *PSG_REGISTER_INDEX_ADDRESS = i;
        *PSG_REGISTER_DATA_ADDRESS = *(address);
        address += totalMusicFrames;
    }
}
```

and here is the same routine, coded in assembly. I don't mention yet some details, before and after this routine, because it will be the subject of the next section.

68K registers used:

- `D0`: currentMusicFrame
- `D1`: totalMusicFrames
- `D2`: registerIndex 0 to 13
- `D3`: loop index 13 to 0
- `A0`: musicData, then musicData + currentMusicFrame, then A0 + totalMusicFrames for each register

```armasm
    ...
    ...
; --- Let's test if music is over
    MOVE.L  _currentMusicFrame, D0       
    MOVE.L  _totalMusicFrames, D1
    CMP.L   D0, D1                   ; if _currentMusicFrame == _totalMusicFrames
    BEQ     dont_play           	; if music is over, pass over the routine call
; --- begin play	
    MOVE.L  _musicData, A0           ; set base pointer to A0.
    ADDA.L  D0, A0                  ; move the base pointer to _currentMusicFrame offset (D0)
    MOVE.L  #0, D2                   ; 14 registers to write to YM-2149 (R0 to R13).
    MOVE.L 	#13, D3                  ; reverse index for loop optimization
 ; --- begin loop over 14 PSG registers  
loop_write_psg_register:
    MOVEA.B D2, PSG_REGISTER_INDEX_ADDRESS	; write the register number
    MOVEA.B (A0), PSG_REGISTER_DATA_ADDRESS	; write the data at the adress
    ADDQ.L  #1, D2                          ; increment register number (D2)
    ADDA.L  D1, A0                          ; A0 = A0 + _totalMusicFrames (D1)
    DBRA    D3, loop_write_psg_register     ; decrement D3. If D3 >= 0 then loop.
; --- end loop. A tune frame has been sent to the YM2149	
    ADDQ.L  #1, (_currentMusicFrame)        ; incrementing currentMusicFrame
dont_play:
    ...	
    ...
```

So the particularity of this algorithm is that it must run at a steady pace, 50 times per second.

I can already hear someone at the back of the room:

> "Great, we can just sync on the VBL (vertical blank), which is at 50 Hz!"

Unfortunately, it's a false good idea: the VBL can be at 50 Hz, 60 Hz, and even 70 hz (monochrome). So
you can't rely on this information. But the Atari ST has programmable "Timers" that we can configure
as we like. This is the subject of the next section, and our routine will be properly invoked at the wanted
frequency.

## Theory: the Timers

Once again, in this section, I won't go into the details of *Timers*, but just what is needed to
understand the way we are going to use them.

First of all, a *timer* is a kind of pacemaker which triggers code at regular intervals. It's a bit like an alarm clock.



So, a *timer* is configured with an execution frequency and associated with the address of a routine to launch. This kind of routine is called an "*Exception*", because it interrupts the execution of the current program for a moment.

The Atari ST has 4 timers: Timer A, Timer B, Timer C and Timer D. Each of them has some specificities (HBL line counter, 200 Hz clock, RS-232 clock), except Timer A, and this is the one we will use.

There are some subtleties to take into account in such a routine, but it will be the subject of the next section.

Setting up the routine, that is to say configuring it, is done with the XBIOS call through *Trap 14* and its routine `#31` (xbtimer). In our case, I will use a C function, already available in `osbind.h`, which lets you specify the frequency and the routine to call. It is better to disable the system generating the interruption from the timer while configuring it.

So here is what configuring the Timer A routine looks like, in C.

```c
Jdisint(13);
Xbtimer(0, 7, 246,  adresseRoutine);
Jenabint(13);
// from now on, the "adresseRoutine" function is triggered at about 50 Hz
```

Explanations:

- `Jdisint(13)`: disables level 13 interruptions. Timer A is a level 13 interruption.
- `Xbtimer(0, 7, 246,  adresseRoutine)`: configures Timer A (0), with a frequency pre-division of 7 (that is to say 1/200), and a final division of 246, which is almost 50 Hz, by mapping the address of the routine in the Timer A vector
- `Jenabint(13)`: enables level 13 interruptions again, including Timer A.

> But what are these parameter values `7` and `246`?

To answer this question, you have to look at the documentation of the __MFP 68901 (Multi Function Peripheral)__, the chip in charge of some timings, in particular the *timers*, so the Timer A. The MFP offers a base clock at `2,4576 MHz`. You can define the wanted frequency with 2 parameters: the **prescaler** and the **divider**. 

Here is the prescaler table:

| Parameter | Frequency prescaler | Resulting frequency |
|-----------|---------------------------|------------------|            
| `1`       | 1 / 4                     | 614 400 Hz       |
| `2`       | 1 / 10                    | 245 760 Hz       |
| `3`       | 1 / 16                    | 153 600 Hz       |
| `4`       | 1 / 50                    | 49 152 Hz        |
| `5`       | 1 / 64                    | 38 400 Hz        |          
| `6`       | 1 / 100                   | 24 756 Hz        |          
| `7`       | 1 / 200                   | 12 288 Hz        |          

Then, you have to apply a **divider** to get the wanted frequency. This divider has an 8-bit precision.

So, to get as close as possible to 50 Hz, you have to choose the pre-division `7`: 12288 Hz, divided by 246, which gives **49,95 Hz**.
If you use 245, you get 50,15 Hz, which is further from our 50 Hz target.

> Note: the value `0` of the divider being mathematically impossible, it represents `256`, but this has no consequence on this tutorial.
> It gives the lowest possible frequency for a timer: `12 288 / 256 = 48 Hz`

Finally, to stop the routine at the end of the program, you just have to configure Timer A with 0 and 0 as frequency pre-divider and divider. The address given as parameter is ignored: `Xbtimer(0, 0, 0,  (void*) 0)`

## Implementing a Timer A routine

As said in the previous section, a *Timer* routine is a bit special:

- You have to make sure to save the state of all the data and address registers, except A7 (SP), of course, before writing the routine.
- The routine must not last longer than the specified frequency (in our case 20 ms)
- You have to restore the state of the previously saved registers.
- The routine must signal that it is finished by clearing a specific bit of a memory register assigned to the state of exceptions. For Timer A, it's the 5th bit of the `$FFFFFA0F` register. Note: in the *Livre du Développeur vol. 2*, this bit is called __the mysterious bit__.
- You have to end the routine with the `RTE` instruction (return from exception) and not `RTS`.

So here is the skeleton of a Timer A routine in Assembly:

```armasm
    MOVEM.L		D0-A6,-(SP)         ; saves registers

    ; ... Do the real JOB HERE ... but do it fast !

	BCLR.B 	#5, $FFFFFA0F     	; clear 5th bit of the service register
	MOVEM.L	(SP)+,D0-A6   		; restore registers
	RTE                         ; Return from exception : end of Timer A interrupt
```

Simple, isn't it?

> But in C? How do we write a function that ends with an RTE and not an RTS?

Don't panic, everything is planned. You just have to put `__attribute__((interrupt))` in the declaration of the function.
Easy++;!

Which gives this, while making sure to set the 5th bit of the service interruption to 0 before leaving:

```c
#define INTERRUPTION_SERVICE_ADDRESS (__uint8_t *)0xFFFFFA0FL
__uint8_t END_OF_INTERRUPT_TIMER_A = ~(1 << 5);

void __attribute__((interrupt)) timerA_Routine_C()
{
   // ... 
   // ... Do the real JOB HERE ... but do it fast !
   // ...

   // End of timer A routine, let's clear the corresponding service bit
    *(INTERRUPTION_SERVICE_ADDRESS) &= END_OF_INTERRUPT_TIMER_A; // clear service bit.
}
```

## The complete Timer A routine to play YM music

I give you here two versions, one in C, the other in assembly

### The Timer A routine, C version

```c
#define PSG_REGISTER_INDEX_ADDRESS (__uint8_t *)0xFF8800
#define PSG_REGISTER_DATA_ADDRESS (__uint8_t *)0xFF8802
#define INTERRUPTION_SERVICE_ADDRESS (__uint8_t *)0xFFFFFA0FL

unsigned long int totalMusicFrames = 0;
unsigned long int currentMusicFrame = 0;
__uint8_t *musicData;

void __attribute__((interrupt)) timerA_Routine_C()
{
    if (currentMusicFrame < totalMusicFrames)
    {
        __uint8_t *address = musicData + currentMusicFrame++;

        for (int i = 0; i < 14; i++)
        {
            *PSG_REGISTER_INDEX_ADDRESS = i;
            *PSG_REGISTER_DATA_ADDRESS = *(address);
            address += totalMusicFrames;
        }
    }

    *(INTERRUPTION_SERVICE_ADDRESS) &= END_OF_INTERRUPT_TIMER_A; // clear service bit.
}
```

> In the final version of this routine, I will use the "write_PSG" function instead of writing at the PSG addresses in the *for* loop. See the [project on Github](https://github.com/fxrobin/atari-st-stuffs/tree/main/ym_player).

### The Timer A routine, Assembly version

```armasm
; -- References to C defined variables and pointers
	XREF    _currentMusicFrame
	XREF    _totalMusicFrames
	XREF    _musicData

; -- Declaring ASM functions to be called from C	
	XDEF    _asm_timerA_Routine

; -- Equates
PSG_ADDRESS_REGISTER 	EQU $FF8800
PSG_ADDRESS_WRITE_DATA 	EQU $FF8802	

; ------------------------------------------------------------------------------
; -- Implementation of  : _asm_timerA_Routine
; -- Description : timed exception routine (Timer A) to send PSG register values
; --               in order to play some sound (and music).
; ------------------------------------------------------------------------------
_asm_timerA_Routine:
    MOVEM.L	D0-A6,-(SP) ; saves registers
; --- Let's test if music is over
    MOVE.L _currentMusicFrame, D0       
    MOVE.L _totalMusicFrames, D1
    CMP.L  D0,D1       ; if _currentMusicFrame == _totalMusicFrames
    BEQ    dont_play   ; if music is over, pass over the routine call
; --- begin play	
    MOVE.L  _musicData, A0  ; set base pointer to _musicData
    ADDA.L  D0, A0          ; move the base pointer to _currentMusicFrame offset (D0)
    MOVE.L  #13,D0          ; 14 registers to write to YM-2149 (R0 to R13). 
    MOVE.L  #0,D2           ; register index (0 to 13)
 ; --- begin loop over 14 PSG registers
loop_write_psg_register:
    MOVEA.B D2, PSG_ADDRESS_REGISTER        ; write the register number
    MOVEA.B (A0), PSG_ADDRESS_WRITE_DATA    ; write the data at the adress
    ADDQ.L  #1, D2                          ; increment D2 (currentRegister)
    ADDA.L  D1,A0                           ; adding _totalMusicFrames to A0
    DBRA    D0, loop_write_psg_register     ; decrement D0. If D0 >= 0 then loop.
; --- end loop. A music frame has been sent to the YM2149	
    ADDQ.L  #1,(_currentMusicFrame)     ; incrementing currentFrame
dont_play:	
    BCLR.B  #5, $FFFFFA0F       ; clear service bit
    MOVEM.L (SP)+,D0-A6         ; restore registers
    RTE                         ; Return from exception
; ------------------------------------------------------------------------------
```

## The main program in C

This version calls the assembly routine.

```c
void run()
{
    // inits display in medium resolution with a custom palette
    screenContext = initMediumResolution();

    Buffer *buffer = loadFile(YM3_FILE);
    initPlayer(buffer);

    displayGreetings();
    displayInfo(buffer);
    displayHeaders();

    locate(0, 9);
    printf("Removing KEYCLICK Sound");
    __uint8_t originalKeyClick = read_byte((__uint8_t *)0x00000484);
    write_byte(0b11111110 & originalKeyClick, (__uint8_t *)0x484);

    Jdisint(13);
    Xbtimer(0, 7, 246, asm_timerA_Routine); // 50 Hz
    Jenabint(13);

    locate(0, 10);
    printf("Timer A routine installed");

    while ((read_byte(SCANCODE_ADDRESS) != 129))
    {
        displayKeyBoardStatus();
        displayStatusBar();
        displayRegistersBar();
        displayVuMeter();
        // let the CPU breathing a little
        Vsync();
    }
    Crawcin();

    // remove timer A routine
    Xbtimer(0, 0, 0, (void *)0);

    soundOff();

    // restore keyclick
    write_byte(originalKeyClick, (__uint8_t *)0x484);

    locate(0, 21);
    printf("Timer A routine removed and KeyClick configuration restored\r\n");
    printf("Cleaning memory...\r\n");
    freeBuffer(buffer);
    printf("Finished. Press [ENTER] to go back to Desktop.\r\n");

    getchar();

    restoreScreenContext(screenContext);
}

int main(int argc, char *argv[])
{
    Supexec(&run);
}

```

## The devil is in the details

### Switching off the key "ding"

We don't want our nice music to be interrupted by key press "dings"
while it plays. It is easy to disable:

```c
#define KEYCLICK_CONF_ADDRESS (__uint8_t *)0x484
...
...
// backup the config
 __uint8_t originalKeyClick = read_byte(KEYCLICK_CONF_ADDRESS);
// disable keyclick sound 
write_byte(0b11111110 & originalKeyClick, KEYCLICK_CONF_ADDRESS);

...
...

// restore the config.
write_byte(originalKeyClick, KEYCLICK_CONF_ADDRESS);

```

Be careful, though, to restore the value of this register before leaving the program.
Which means you have to save it beforehand.

### And I switch off the sound

Before going back to the Desktop and leaving the program, you have to "switch off" any sound production.

I do it by telling register R7 to disable everything, strangely by setting all the useful bits (6 bits) to 1.

```c
void soundOff()
{ 
    write_byte(7, PSG_REGISTER_INDEX_ADDRESS);        
    write_byte(0b00111111, PSG_REGISTER_DATA_ADDRESS); // mixer, deactivate (1 !) all
}
```

### Keyboard

I won't go into the details of handling the __intelligent keyboard__ of the Atari ST.
Yes, it's really "intelligent": `IKBD`, Intelligent Keyboard.

In our case, you just have to watch the address `$FFFC02` and check if it equals `129`, which matches
the press and release of the `ESC` key.

## Conclusion

Here we are with a nice routine to play simple YM files. Our ears are now delighted!
The whole thing looks a bit laborious, but what a pleasure to hear these *Chiptunes*!

Finally, if you want to go further in composing YM-2149 music, I suggest you use
[Arkos Tracker 2](https://www.julien-nevo.com/arkostracker/).

> I thank Lyloo for the careful proofreading of this article.

## Links & bibliography

- [Atari ST Chiptunes "the evolution of soundchip music on Atari ST, by Georges KESSELER (Haxogreen 2018)](<https://www.youtube.com/watch?v=BxEgrkY22vg&list=PLLEkTmNIRKoPlvYx8EFjuWBBqsNDKf-wT>)
- [Livre du développeur Atari ST,  2ème edition](https://devlynx.ti-fr.com/ST/le%20livre%20du%20developpeur%20tome%202%20PDF.zip)
- [Atari ST Internals](https://www.synacktiv.com/ressources/Atari-ST-Internals.pdf)
- [Hardware Atari ST](https://devlynx.ti-fr.com/ST/Hardware%20ATARI%20PDF.zip)
- [Atari ST Scancodes & ASCII Table](https://www.jchr.be/atari/tables.htm)
- [Interrupt vectors of the 68K and of the MFP 68901](http://atariste.free.fr/asm/assembleur10j06.htm)
- [YM archives](https://pacidemo.planet-d.net/aldn)
- [demozoo.org : mad Mmax. (Jochen Hippel)](https://demozoo.org/sceners/2630/)
- [YM file formats](https://raw.githubusercontent.com/skeezix/zikzak/master/zik80/audio-gen/ym-file-format.txt)
- [Arnaud Carré: YM6! description](http://leonard.oxg.free.fr/ymformat.html)
