---
layout: post
title: "4 bitplanes of the Atari ST"
subtitle: "Structure of the video memory in 320x200 of the Atari ST"
logo: atari-st-bomb.png
category: retro
tags: [Retro, C, Atari]
lang: en
ref: atari-st-4-bitplanes
permalink: /en/atari-st-4-bitplanes/
---

<div class="intro" markdown='1'>
When you get back into Atari ST programming, and especially into displaying
pixels on screen, you quickly realize that we picked up some really bad habits
with our "modern" computers, where the memory structure is very simple in comparison.

This article, illustrated with C programs, will FINALLY let you understand this layout,
which is particularly surprising, not to say strange.

Join my friend Fred, who left his Amiga aside for a while to come to the dark side of the Atari ST,
in his quest for displaying pixels!
</div>
<!--excerpt-->

## Preamble and setting the scene

> Fred: "I want to display animated Sprites with music at the same time, at 60 FPS!"

Wait a minute! Back to 1985, Great Scott! You only have 16 colors at your disposal,
among 4096 if you are the lucky owner of an STE, or only 512 for the ST and STF.

And you will laugh, but to change the color of 1 pixel on screen, you will have to handle
different bits spread over 4 distinct bytes!

> Fred: "But! Er!!! It's complicated!"

Yes, it is a bit complicated, but it is a necessary evil to save RAM! And you will see, 64 consecutive bits will let you
define the color of 16 pixels, and so on, every 8 bytes (64 bits).

Come on, without further ado I will explain it to you calmly, but you can forget about playing music at the same
time for now!

## The video memory

When the Atari ST starts, a memory area is reserved and holds the display information of the pixels shown on screen. In this article I will only talk about low resolution display, that is to say 320x200 in 16 colors.

The address of this memory area can vary. Indeed, at startup, the end of the RAM is allocated. So it depends on the size of the memory:
- with an ST equipped with 4 MB of RAM, it is located at address `3F8000`;
- whereas it is located at address `F8000` for an ST equipped with only one megabyte.

Moreover, in practice, the address of the video memory can be changed, with some constraints in the case of the ST (the STE does not have these constraints), but this is another topic I will not cover here (*double buffering*, etc.).

This memory area is 32,000 bytes long, that is to say a bit less than 32 KB, since 1 KB = 1024 bytes.

In C, I have a function `Logbase()` which returns the pointer to this memory area.

```c
videoAddress = Logbase();
```

Since a pixel on screen refers to one color among 16, only 4 bits per pixel are needed
to specify the reference of the color to display. Yes indeed, 4 bits == 16 possible values (from 0 to 15).

A little reminder, just in case:

| Decimal | Binary  | Hex  |
|--------:|--------:|:----:|
| `0`     | `0000`  | `0`         |
| `1`     | `0001`  | `1`         |
| `2`     | `0010`  | `2`         |
| `3`     | `0011`  | `3`         |
| `4`     | `0100`  | `4`         |
| `5`     | `0101`  | `5`         |
| `6`     | `0110`  | `6`         |
| `7`     | `0111`  | `7`         |
| `8`     | `1000`  | `8`         |
| `9`     | `1001`  | `9`         |
| `10`    | `1010`  | `A`         |
| `11`    | `1011`  | `B`         |
| `12`    | `1100`  | `C`         |
| `13`    | `1101`  | `D`         |
| `14`    | `1110`  | `E`         |
| `15`    | `1111`  | `F`         |

## The palette and color encoding

The Atari ST palette is located at the fixed address `$FF8240`. In C, I have
functions which directly call TOS features to get (*read*) and set (*write*) values
of the palette, or even define a whole new palette by copying an equivalent structure.

Each color is expressed on 16 bits, that is to say 2 bytes, or 1 *word*.
So 32 bytes are used for the palette (16 colors * 2 bytes).

These 16 bits let you specify the "RGB" (Red Green Blue) value of the color.

Actually, only the 12 least significant bits are really used on STE, and only 9 bits spread over these 12 bits in the case of an ST/STF.

Each color component can go from:

- 0 to 7 (3 bits) in the case of an Atari ST
- 0 to F (4 bits) for the STE, but with a specific layout which does not follow 0 to F in a natural and classic way.
  
Indeed, on STE, in order to be compatible with the ST while also allowing 4096 shades instead of 512, the values between 8 and F are spread this way, from the lowest to the highest: `0, 8, 1, 9, 2, A, 3, B, 4, C, 5, D, 6, E, 7, F`. The extra STE values are thus interleaved within the possible ST values.
  
We will focus exclusively on a palette in "Normal" ST mode, knowing that the colors defined this way are compatible with the Atari STE.

You can notice there are 8 possible values (from 0 to 7) for each component. That makes 8 x 8 x 8 = 512 possible colors.

Here are some examples representing some colors:

| ` RGB` | Color        |
|--------|--------------|            
| `0777` | white        |
| `0000` | black        |
| `0700` | red          |
| `0070` | green        |
| `0007` | blue         |
| `0300` | Dark red     |
| `0003` | Dark blue    |
 
Fred, look, the 4 most significant bits are always 0. The palette is encoded on 12 bits only.

For the following examples, we will use this *little* palette, defined in C this way:

```c
__uint16_t palette[16] =
    {
        0x000, // color 0
        0x300, // color 1 
        0x030, // color 2
        0x003, // color 3
        0x330, // color 4
        0x033, // color 5
        0x303, // color 6
        0x333, // color 7
        0x000, // color 8
        0x700, // color 9, bright red
        0x070, // color 10, bright green
        0x007, // color 11, bright blue
        0x770, // color 12
        0x077, // color 13
        0x707, // color 14
        0x777  // color 15
    };
```

> Note that the 4 most significant bits are omitted here.
> `__uint16_t` is an unsigned 16-bit type.

## The structure of consecutive 64-bit blocks (4 x 16 bits)

Here comes the time, not of laughter and songs, but to tackle the famous "4 bitplanes" structure.

It is rather peculiar, but when you "go back" to 1985, this structure makes total sense when it comes to handling
multiple resolutions with colors referring to a palette, all of this in a constrained memory space,
in our case, let me remind you: about 32 KB, which is a lot on a computer with only 520 KB!

These 64 bits, spread over 4 words of 16 bits, will be used to represent 16 consecutive pixels.

> Fred: "But then, tell me, for example, how is the first pixel at the top left represented, if I want it red!"

Well first, "red" in our palette is the color at index 9 of the array. Indeed, at this index we find the definition of red in RGB, that is to say 0x700.

So you have to put "9" somewhere in memory to say "display some red for me"!

Just in case, 9 in binary is written `1001`.
The rightmost bit is the least significant bit. The leftmost bit is the most significant bit.

> Fred: "But where do I put this `1001` so that my first pixel at the top left is red?"

This is where it gets complicated, you will have to spread each of these bits over 4 different words (*word*, 16 bits):

- 1st word: on the leftmost bit (so the most significant bit), you have to put the least significant bit of 9, that is to say `1`
- 2nd word: on the leftmost bit, you have to put the 2nd bit of 9, that is to say `0`
- 3rd word: still on the leftmost bit, you have to put the 3rd bit of 9, that is to say `0`
- 4th word: again on the leftmost bit, you have to put the 4th and last bit of 9, that is to say `1`

Which gives the following values for these first 4 words, in binary.

```c
__uint16_t pixels[4] =
    {
        0b1000000000000000,         
        0b0000000000000000,          
        0b0000000000000000,         
        0b1000000000000000 
    };
```

I deliberately placed the words one below the other. Look at the first column (after `0b`)!
You can see the number `1001` vertically, knowing that the least significant bit of this number is placed
on the first word, and the most significant bit on the second word.

It is a bit like dealing cards to different players:

- the cards are the "bits" of the color index in the palette,
- the players are the 4 consecutive words.

> Fred: "Wow, what a pain! And how do I get green next to the red now?"

Well, green in our palette is color 10, which is written `1010` in binary.
So we do the same thing again on each word, but this time on each of the bits located 1 shift to the right of the most significant bit, the ones that let us set the red color. So I successively place the bits `1010` spread over the 2nd column of each word.

```c
__uint16_t pixels[4] =
    {
        0b1000000000000000,         
        0b0100000000000000,          
        0b0000000000000000,         
        0b1100000000000000 
    };
```

You see, in the 2nd column, the number "1010" appeared, when you read from top to bottom.

Now, if you want blue on the 16th pixel of the screen ...

> Fred: "I know! I put `1011`, because it is the reference of blue, on the 16th bit of my 4 words.

```c
__uint16_t pixels[4] =
    {
        0b1000000000000001,         
        0b0100000000000001,          
        0b0000000000000000,         
        0b1100000000000001 
    };
```

To sum up, here is what we did (I removed from this diagram the bits and colors we did not
use in this example, even if black, at 0, is indeed a color!)

![Diagram](/images/atari-st-4-bitplanes/schema-4-bitplanes.png){: .fakescreen}

To help you in an interactive way, here is a [little simulator](/en/atari-st-4-bitplanes-simulator/).

> Fred: "Actually, it's simple, but to change 1 pixel, you have to handle 4 bytes spread over 4 words!"



Yes, it is a bit complicated, I must admit, and it is one of the reasons why "sprites" on the Atari ST
are very often 16 pixels wide, because this way they are handled as a single block.

> Fred: "And if I want to repeat the same pattern for the next 16 pixels?"

Easy: you copy the 4 words to an address located 4 words (64 bits) further, that is to say 8 bytes further, and so on.

On a screen line, you have 20 blocks of 16 pixels. Each block takes 8 bytes (64 bits, 4 words).
So a line is made of 160 bytes.

And when you know there are 200 lines, that makes indeed 32000 bytes to represent the screen (160 bytes x 200 lines).

> Fred: "Wowww, I got it!"

## Putting it into practice in C

For this hands-on part, I installed the GCC "Cross-Compiler" for Motorola 68000 on my Linux.
The installation details are in [this article](/c-programming-for-atari-st-with-linux/).

On top of that, I installed [libcmini](https://github.com/freemint/libcmini) which lets me get a small `.TOS` executable on the Atari ST.

Here is the source code of a program which illustrates everything we have just seen.

```c
#include <sys/types.h>
#include <stdio.h>

__uint16_t* videoAddress;

const short LOW_RES = 0;
const short MEDIUM_RES = 1;

__uint16_t savedResolution;
__uint16_t savedPalette[16];

__uint16_t palette[16] =
{
    0x000, 
    0x300,
    0x030,
    0x003,
    0x330,
    0x033,
    0x303,
    0x333,
    0x000,
    0x700,
    0x070,
    0x007,
    0x770,
    0x077,
    0x707,
    0x777
};

// gets color value in the current palette
__uint16_t GetColor(short colorIndex)
{
    return Setcolor(colorIndex, -1);
}

// saves the current palette into a buffer
void SavePalette(__uint16_t* paletteBuffer)
{
    for(int i=0; i < 16; i++)
    {
        paletteBuffer[i] = GetColor(i);
    }
}

// saves the current resolution and its palette
void SaveResolutionAndPalette()
{
    savedResolution = Getrez(); // Get current resolution
    SavePalette(savedPalette); // Save the palette
}

// restores the saved resolution and its palette
void RestoreResolutionAndPalette()
{
    Setscreen(-1,-1, savedResolution);
    Setpalette(savedPalette);
}

// changes the current resolution
void SetResolution(short resolution)
{
    Setscreen(-1,-1, resolution);
}

void DisplayInfo()
{
    SetResolution(MEDIUM_RES);
    Setcolor(0, 0x000);
    Setcolor(1, 0x777);
    Setcolor(2, 0x700);
    Setcolor(3, 0x070);
    printf("Starting ...\r\n");
    printf("Video Address : %x\r\n", videoAddress);
    printf("Press [ENTER]\r\n");
    getchar();
}

void DisplayScreen()
{
    // pattern : 16 pixels into 4 words
    __uint16_t pixels[4] =
    {
        0b1000000000000001,
        0b0100000000000001,
        0b0000000000000000,
        0b1100000000000001
    };

    // not optimized, but better for understanding
    // 20 blocks * 200 lines = 4000 iterations
    for(int i = 0 ; i < 4000 ; i ++)
    {
        short offset = 4 * i;
        videoAddress[offset]     = pixels[0];
        videoAddress[offset + 1] = pixels[1];
        videoAddress[offset + 2] = pixels[2];
        videoAddress[offset + 3] = pixels[3];
    }
}

// demo runs here
int main(int argc, char *argv[])
{
    // inits
    videoAddress = Logbase(); // get the logical pointer of the video RAM
    SaveResolutionAndPalette();
    DisplayInfo();
 
    // demo
    SetResolution(LOW_RES);
    Setpalette(palette);
    DisplayScreen();    
    getchar();

    // restore initial state   
    RestoreResolutionAndPalette();
    return 0;
}
```

> Note: using libcmini forces me to put `\r\n` to get a proper line break in the `DisplayInfo` function, but this is not
> the normal behavior of `printf`.

To compile it, this Makefile:

```makefile
CC=m68k-atari-mint-gcc
LIBCMINI=/usr/m68k-atari-mint/libcmini
CFLAGS=-std=gnu99 -I/usr/m68k-atari-mint/include-libcmini -nostdlib $(LIBCMINI)/crt0.o 
LINKFLAGS=-s -L$(LIBCMINI) -lcmini -lgcc
all: clean main

main: 
	$(CC) $(CFLAGS) main.c -o main.tos $(LINKFLAGS)

clean:
	rm -rf *.tos
```

and to run it:

```bash
$ make all && hatari main.tos
```

And we get the first info screen (not very talkative, but it's a start):

![DisplayInfo](/images/atari-st-4-bitplanes/grab0001.png){: .fakescreen}

Then after pressing the `ENTREE` key:

![DisplayScreen](/images/atari-st-4-bitplanes/grab0002.png){: .fakescreen}

With a little zoom on the first 3 blocks of 16 pixels (red, green on the first two pixels, then blue on the 16th pixel):

![DisplayScreen](/images/atari-st-4-bitplanes/zoom.png){: .fakescreen}

Then after pressing the `ENTREE` key, back to the *Desktop* with the right resolution and the right palette.

![Back to GEM](/images/atari-st-4-bitplanes/grab0003.png){: .fakescreen}

## Conclusion

You see, it was not that complicated.

> Fred: "But it's also because you explain things so well..."

You're going to make me blush! And you know what, everything you have just understood is also valid on your Amiga, which, I
have to admit even if it is hard for me, is a bit more powerful than my Atari ST on this point. Indeed, on your Amiga, you can have a 64-color palette in 320x256 which uses 6 bitplanes, where 1 pixel is spread over 6 words!

But I will end this article with the words "Atari ST", so as not to conclude on the Amiga, that would be the last straw.
Damn, again ...

Atari ST!!!

*Voilà*, that's much better.

## Thanks

I would like to thank Lyloo and Vincent Rivière for their careful proofreading of this article and for their kind advice.

- Vincent Rivière's Vretrocomputing YouTube channel: <https://www.youtube.com/c/Vretrocomputing>
- Vretrocomputing Facebook page: <https://www.facebook.com/Vretrocomputing/>
