---
layout: post
title: "Atari ST: C and assembly working together"
subtitle: "C code calling assembly code, and vice versa"
logo: atari-rainbow.png
category: retro
tags: [Retro, Assembly, Atari]
lang: en
ref: m68k-atari-st-assembly-and-c
permalink: /en/m68k-atari-st-assembly-and-c/
---

<div class="intro" markdown='1'>

It is not rare to have to mix C code and assembly code in the same program.
Indeed, if a program is generally simpler to write in C, some parts are 
paradoxically easier to write in assembly.

So the idea is to enjoy the best of both worlds. 

> In the end, it reminds me of Java calling C/C++ through JNI or JNA, which can itself call assembly.
> But that is another story...

This short tutorial shows how to compile, from Linux, a program mixing C and assembly for the TOS of the Atari ST
with the `vasm` compiler and the `m68k-atari-mint-gcc` compiler.

The executable file will be run with the HATARI emulator, like in the article about [cross-compilation 
in C](/c-programming-for-atari-st-with-linux/).

*Spoiler*: I will use all of this to implement a Timer A routine
in order to play YM-2149 music files in the "`YM3!`" format at 50 Hz, in a future tutorial...

</div>
<!--excerpt-->

## Prerequisites

For this tutorial, you will need:

- the M68K compiler `vasm`
- the C cross-compiler `m68k-atari-mint-gcc`

Please have a look at my articles about:

- the [configuration of `vasm`](/en/m68k-atari-st-assembly-linux/)
- the [configuration of `m68k-atari-mint-gcc`](/c-programming-for-atari-st-with-linux/)

To compile Motorola 68000 (M68K) assembly, I am going to use `vasm`.
Indeed, `vasm` is a multi-platform compiler (including my Linux) and multi-target (including the M68K).
Its syntax is very (very, very) close to the Devpack one, which I prefer.

There are other solutions to compile M68K assembly, especially with GCC itself, but 
I prefer to do it with `vasm`. 

The tools are ready.

## Principles

The goal of this tutorial is to show the following simple cases:

- Case ALPHA   : C code calling a simple function written in assembly.
- Case BRAVO   : assembly code calling a simple function written in C.
- Case CHARLIE : C code calling an assembly function with input parameters and returning a value.

> Be careful, we are talking about C code here, not C++, for which there would be some
> extra subtleties with the use of `extern "C" { }` .

The source code shown in this article is available on GitHub: {%include github.html repository="fxrobin/atari-st-stuffs/tree/main/c_and_asm" %}

## Case ALPHA: calling ASM from C

To call assembly code from a C function, you have to:

- in the C code: declare the prototype of the function. e.g.: `void asm_helloBitmapBrothers();`
- in the ASM code: 
  - add the instruction `XDEF _asm_helloBitmapBrothers`. This instruction makes the label *visible* during the *linking* phase.
  - implement the function with the label `_asm_helloBitmapBrothers:` without forgetting the `RTS` at the end of the implementation

> All the declarations made in C will have their assembly representation prefixed with `_` (underscore).
> This is the reason why the C prototype `void asm_helloBitmapBrothers();` becomes `_asm_helloBitmapBrothers`.
> On top of that, I chose to prefix a function implemented in assembly with `asm_` 
> for *teaching* purposes, to understand the interactions and the calls.

To sum up:

File `main.c`
```c
// declaration of the function coded in assembly
void asm_helloBitmapBrothers();

void main()
{
	// calling the function the classic way.
	asm_helloBitmapBrothers(); 
}
```

and on the assembly side:

File: `asm_functions.s`
```armasm
; ------------------------------------------------------------
; Declaration of the ASM function to be called from C 
; ------------------------------------------------------------
	XDEF _asm_helloBitmapBrothers
; ------------------------------------------------------------


; ------------------------------------------------------------
; Implementation of  : void asm_helloBitmapBrothers(); 
; Description : writes the string placed in MESSAGE
; ------------------------------------------------------------
_asm_helloBitmapBrothers:
	PEA 	MESSAGE  	; Stack : 4 bytes 
	MOVE.W	#9,-(SP)	; Stack : 2 bytes (#9: display string)
	TRAP	#1			; displaying the string
	ADDQ.L	#6,SP		; Stack : ajustment 6 bytes (4+2) 
	RTS
; ------------------------------------------------------------

; ------------------------------------------------------------
; -- EQUATES
; ------------------------------------------------------------
CR	EQU	$0D	; ASCII Carriage Return
LF	EQU	$0A	; ASCII Line Feed
ES	EQU	$00	; End of string 
; ------------------------------------------------------------

; ------------------------------------------------------------
; -- DATA 
; ------------------------------------------------------------
MESSAGE:
	DC.B	  "Hello Bitmap Brothers!",CR,LF,ES	                             
; ------------------------------------------------------------	
```


## Case BRAVO: calling C from ASM

To call a C function from assembly code, you have to:

- in the C code: have a completely classic function. Example: `void helloPalaceSoftware()`
- in the assembly code:
  - declare the function with the `XREF` instruction. Example: `XREF _helloPalaceSoftware`.
  - call the function, then seen as a classic *routine*, with `JSR` or `BSR`. Example: `BSR _helloPalaceSoftware`

> Just like in case Alpha, the `_` (underscore) prefix is important for the *linking* to be done correctly.
> Be careful not to mix up `XREF` and `XDEF`. In our case Bravo, it is `XREF`: declaration of an external reference.

Examples:

File `main.c`
```c
void helloPalaceSoftware()
{
	puts("Hello Palace Software!");
}
```

File `asm_functions.s`
```armasm
; ------------------------------------------------------------
; Declaration of the C function to be called from ASM 
; ------------------------------------------------------------
	XREF _helloPalaceSoftware
; ------------------------------------------------------------	


;	... classic assembly code ...
;	...
;	...
	BSR     _helloPalaceSoftware    ; Calls C function void helloPalaceSoftware();		
;	...
;	...	
```

## Case CHARLIE: "advanced" ASM call from C

The idea is to call an assembly routine which expects parameters and returns a value.
To illustrate this case, we will have the prototype `unsigned int asm_multiply(unsigned int a, unsigned int b);` which will be implemented in assembly. 

To understand this case well, you need to know how parameters are passed through the stack.
The *stack* is reachable via the `SP` alias in assembly. By the way, it is the representation of the `A7` register, dedicated to the current address
of the *stack*.

There are very good explanations about how the stack works, given by Vincent Rivière in his
[assembly tutorials](https://www.youtube.com/watch?v=w9G-DidbTeU&list=PLpqOJeWrMJfRF8UMTGOHvmcagQlvo-zUo) and also in 
the [ASM courses](http://www.labibleatari.fr/pages/disque/programmation/assembleur/cours/ferocelapincoursserie1.html) by Feroce Lapin.

In our case, the ASM code will get the 2 arguments (a and b) from the *stack* and will return the value in the `D0` register.

So I will only give a few extra details here:
- the access to the arguments on the *stack* must be shifted by 4 bytes because, before holding the arguments, it contains the return address needed by the `RTS` instruction. This address is placed transparently by the C function call.
- each argument is placed on the *stack* starting from the rightmost argument;
- each argument always takes 32 bits (4 bytes) on the *stack*, whatever the precision of the argument. E.g.: an argument of type `char` (8 bits) will still take 32 bits on the *stack*. The real value being placed, obviously, on the least significant byte.
- the return value must be placed in the `D0` register before the `RTS` instruction.

Examples:

File `main.c`
```c
unsigned int asm_multiply(unsigned int a, unsigned int b);

void main()
{
	unsigned int total = asm_multiply(6, 3);
	// total contains 18 
}	
```

In this example the stack contains:

```
(SP+8) -> $ 4 bytes : #3 (2nd argument)
(SP+4) -> $ 4 bytes : #6 (1st argument)
(SP)   -> $ 4 bytes : $<return address> 
```

So, to get the arguments, you first have to shift by 4 bytes to move beyond the return address of the routine.

File `asm_functions.s`
```armasm
; -----------------------------------------------------------------------------
; Declaration of the C function to be called from ASM 
; -----------------------------------------------------------------------------
	XDEF _asm_multiply
; -----------------------------------------------------------------------------

; -----------------------------------------------------------------------------
; -- Implementation of  : __uint32_t asm_multiply(__uint32_t a, __uint32_t b); 
; -- Description : multiplies 2 numbers (16 bits unsigned integers) and returns 
; --               the value in D0.
; -----------------------------------------------------------------------------
_asm_multiply:
	MOVE.L	4(SP), D0	;get 1st parameter (32 bits), put in D0
	MOVE.L	8(SP), D1	;get 2nd parameter (32 bits), put in D1
	MULU	D1, D0		;multiply D1 with D0 and put the result in D0
	RTS
; -----------------------------------------------------------------------------
```

## Complete code, Makefile and execution

Here is the C and ASM code of all these examples, gathered in a single program:

File `main.c`
```c
#include <sys/types.h>
#include <stdio.h>

#include "fx_screen.h"

//================================================================
// ASM functions. Implemented in "asm-functions.s"
void asm_helloBitmapBrothers();
void asm_callbackHelloPalaceSoftware();
void asm_keypressed();
__uint32_t asm_multiply(__uint32_t a, __uint32_t b);

//================================================================
// Standard C function. Callable (and called) from ASM.
void helloPalaceSoftware()
{
    printf("C > Hello Palace Software\r\n");
}

//================================================================
// Main program
void run()
{
    // inits display in medium resolution with a custom palette
    ScreenContext* screenContext = initMediumResolution();
    
    // Starting the demo
    printf("Starting C <-> ASM Demo\r\n");
    printf("-----------------------\r\n");

    // simply calls ASM   
    asm_helloBitmapBrothers();

    // calls ASM which calls a C function
    asm_callbackHelloPalaceSoftware(); 

    // calls a "complex" function with parameters and return value
    printf("asm_multiply(6,3) =  %d\r\n", asm_multiply(6, 3)); 

    printf("\r\nFinished [PRESS ENTER]\r\n");

    // let's call a last function coded in ASM
    asm_keypressed();

    // Restoring the resolution and its palette  
    restoreScreenContext(screenContext);
}

//================================================================
// Standard C entry point
int main(int argc, char *argv[])
{  
    // switching to supervisor mode and execute run()
    // needed because of direct memory access for reading/writing the palette
    Supexec(&run);
}
```

Don't pay too much attention to `fx_screen.h` and `fx_screen.c`. They simply contain a few functions and constants to switch to
"MEDIUM RESOLUTION" mode, save the palette, and then go back cleanly to the GEM DESKTOP.

As I use `libcmini`, I have to write `\r\n` instead of `\n`, even if this is not the standard behavior
expected from `printf()`.

In the following file, the examples are a bit richer than in the previous explanations, but they
are basically the same.

File `asm_functions.s`
```armasm
; -------------------------------------------------------------------------------
; -- Declaring C functions to be called by ASM	
; -------------------------------------------------------------------------------
	XREF	_helloPalaceSoftware	; mapped to void helloPalaceSoftware();
; -------------------------------------------------------------------------------

; -------------------------------------------------------------------------------
; -- Declaring ASM functions to be called from C
; -------------------------------------------------------------------------------
	XDEF	_asm_helloBitmapBrothers
	XDEF	_asm_callbackHelloPalaceSoftware
	XDEF	_asm_keypressed
	XDEF	_asm_multiply
; -------------------------------------------------------------------------------

; -------------------------------------------------------------------------------
; -- Implementation of  : void asm_helloBitmapBrothers();
; -- Description : write the string placed in MESSAGE
; -------------------------------------------------------------------------------
_asm_helloBitmapBrothers:
	PEA			MSG_PREFIX		; Stack : 4 bytes (PEA = PUSH EFFECTIVE ADDRESS)
	BSR			print_string        
	ADDQ.L		#4,sp			; Stack : ajustment 4 bytes
	PEA			MESSAGE			; Stack : 4 bytes 
	BSR			print_string
	ADDQ.L		#4,sp			; Stack : ajustment 4 bytes
	RTS
; -------------------------------------------------------------------------------

; -------------------------------------------------------------------------------
; -- Implementation of  : void  asm_callbackHelloPalaceSoftware(); 
; -- Description : Simply calls the C funtion "helloPalaceSoftWare()".
; -------------------------------------------------------------------------------
_asm_callbackHelloPalaceSoftware:
	PEA		MSG_PREFIX				; Stack : 4 bytes 
	BSR		print_string            
	ADDQ.L	#4,sp					; Stack : ajustment 4 bytes
	BSR		_helloPalaceSoftware	; Calls C void helloPalaceSoftware();
	RTS
; -------------------------------------------------------------------------------

; -------------------------------------------------------------------------------
; -- Implementation of  : void asm_keypressed(); 
; -- Description : wait for a key to be pressed. 
; -------------------------------------------------------------------------------
_asm_keypressed:
	MOVE.W	#8,-(sp)	; Stack : 2 bytes (#8 = key pressed wait)
	TRAP	#1
	ADDQ.L	#2,sp		; Stack : ajustment 2 bytes
	RTS
; -------------------------------------------------------------------------------

; -------------------------------------------------------------------------------
; -- Implementation of  : __uint32_t asm_multiply(__uint32_t a, __uint32_t b); 
; -- Description : multiplies 2 numbers (16 bits unsigned integers) and returns 
; --               the value in D0.
; -------------------------------------------------------------------------------
_asm_multiply:
	MOVE.L	4(SP), D0	;get 1st parameter (32 bits), put in D0
	MOVE.L	8(SP), D1	;get 2nd parameter (32 bits), put in D1
	MULU	D1, D0		;multiply D1 with D0 and put the result in D0
	RTS
; -------------------------------------------------------------------------------

; -------------------------------------------------------------------------------
; -- ASM routine : print_string 
; -- Description : Subroutine to easily print a string.
; -- Usage : 	PEA		MSG				; Stack : 4 bytes 
; --			BSR		print_string        
; --			ADDQ.L	#4,sp			; Stack : ajustment 4 bytes
; -------------------------------------------------------------------------------             
print_string:
	MOVE.L	4(SP),D0	; let's get the parameter in the stack with offset
	MOVE.L	D0,-(SP)	; place it on the stack again
	MOVE.W	#9,-(SP)	; Stack : 2 bytes (#9 = display string)
	TRAP	#1			; displaying the prefix
	ADDQ.L	#6,SP		; Stack : ajustment 6 bytes (4+2) 
	RTS
; -------------------------------------------------------------------------------	

; -------------------------------------------------------------------------------   
; -- EQUATES
; -------------------------------------------------------------------------------
CR	EQU	$0D		; ASCII Carriage Return
LF	EQU	$0A		; ASCII Line Feed
ES	EQU	$00		; End of string 
; -----------------------------------------------

; -------------------------------------------------------------------------------
; -- DATA
; -------------------------------------------------------------------------------
MESSAGE:
	DC.B	"Hello Bitmap Brothers!",CR,LF,ES
MSG_PREFIX:
	DC.B	"ASM > ",ES
; -------------------------------------------------------------------------------
```

File `Makefile`
```make
SOURCES_DIR=./src
BUILD_DIR=./build
DIST_DIR=./dist

# VASM PARAMETERS
ASM=vasmm68k_mot
ASMFLAGS=-Faout -quiet -x -m68000 -spaces -showopt

# GCC PARAMETERS
LIBCMINI=./libcmini
CC=m68k-atari-mint-gcc
CFLAGS=-c -std=gnu99 -I$(LIBCMINI)/include -g

# LINKER PARAMETERS
LINKFLAGS=-nostdlib -s -L$(LIBCMINI)/lib -lcmini -lgcc -Wl,--traditional-format

all: prepare dist

prepare: clean
	mkdir -p $(BUILD_DIR)

clean-compile : clean asm_functions.o screen.o main.o

asm_functions.o: prepare
	$(ASM) $(ASMFLAGS) $(SOURCES_DIR)/asm_functions.s -o $(BUILD_DIR)/asm_functions.o

fx_screen.o: prepare
	$(CC) $(CFLAGS) $(SOURCES_DIR)/fx_screen.c -o $(BUILD_DIR)/fx_screen.o

main.o: prepare
	$(CC) $(CFLAGS) $(SOURCES_DIR)/main.c -o $(BUILD_DIR)/main.o

main: main.o asm_functions.o fx_screen.o
	$(CC) $(LIBCMINI)/lib/crt0.o \
	      $(BUILD_DIR)/asm_functions.o \
		  $(BUILD_DIR)/fx_screen.o \
		  $(BUILD_DIR)/main.o \
		  -o $(BUILD_DIR)/main.tos $(LINKFLAGS);

dist: main
	mkdir -p $(DIST_DIR)
	cp $(BUILD_DIR)/main.tos $(DIST_DIR) 	

clean:
	rm -rf $(BUILD_DIR)
	rm -rf $(DIST_DIR)
```

> I use `libcmini` to get a small `.tos` binary.

Then, to compile and link the program:

```bash
$ $ make
rm -rf ./build
rm -rf ./dist
mkdir -p ./build
m68k-atari-mint-gcc -c -std=gnu99 -I./libcmini/include ./src/main.c -o ./build/main.o
vasmm68k_mot -Faout -quiet -x -m68000 -spaces -showopt ./src/asm_functions.s -o ./build/asm_functions.o

message 2050 in line 17 of "./src/asm_functions.s": operand optimized: label->(d16,PC)
>    PEA        MSG_PREFIX  ; Stack : 4 bytes (PEA = PUSH EFFECTIVE ADDRESS)

message 2054 in line 18 of "./src/asm_functions.s": branch optimized into: b<cc>.b
>    BSR     print_string            

message 2050 in line 20 of "./src/asm_functions.s": operand optimized: label->(d16,PC)
>    PEA     MESSAGE        ; Stack : 4 bytes (PEA = PUSH EFFECTIVE ADDRESS)

message 2054 in line 21 of "./src/asm_functions.s": branch optimized into: b<cc>.b
>    BSR     print_string

message 2050 in line 29 of "./src/asm_functions.s": operand optimized: label->(d16,PC)
>    PEA        MSG_PREFIX  ; Stack : 4 bytes (PEA = PUSH EFFECTIVE ADDRESS)

message 2054 in line 30 of "./src/asm_functions.s": branch optimized into: b<cc>.b
>    BSR     print_string            
m68k-atari-mint-gcc -c -std=gnu99 -I./libcmini/include ./src/fx_screen.c -o ./build/fx_screen.o
m68k-atari-mint-gcc ./libcmini/lib/crt0.o \
      ./build/asm_functions.o \
          ./build/fx_screen.o \
          ./build/main.o \
          -o ./build/main.tos -nostdlib -s -L./libcmini/lib -lcmini -lgcc;
mkdir -p ./dist
cp ./build/main.tos ./dist 
```

> We can see that `vasm` makes a few optimizations along the way.

Then to run it:

```bash
$ hatari ./dist/main.tos
```

We get the following screen:

![TOS Result](/images/m68k-atari-st-assembly-and-c/capture.png){: .fakescreen}

*Et voilà!*

To complete the picture, when we examine the `main.o` file, we understand why we have to add `_` (underscore) in the ASM code.
Indeed, all the functions have been declared with a label preceded by `_`.

```bash
$ m68k-atari-mint-nm ./build/main.o
         U _asm_callbackHelloPalaceSoftware
         U _asm_helloBitmapBrothers
         U _asm_keypressed
         U _asm_multiply
0000001c T _helloPalaceSoftware
         U _initMediumResolution
00000000 t .LC0
00000030 t .LC1
00000049 t .LC2
00000062 t .LC3
00000084 t .LC4
00000110 T _main
         U ___main
         U _printf
         U _puts
         U _restoreScreenContext
0000009e T _run
```

## Conclusion

As announced in the introduction, I will use these elements to code a routine which plays `.ym` files for our YM-2149.
Indeed, the main part of this future program will be coded in C, but there will be some back and forth with assembly code, especially
to declare a Timer A routine executed 50 times per second (50 Hz).

This will be in the next episode!

> Thanks to Lyloo for the careful proofreading of this article.

## Links

- [How to use VASM m68k assembly code within GCC C/C++ programs](https://bus-error.nokturnal.pl/article1-How-to-use-VASM-m68k-assembly-code-within-GCC-C-C-programs>) (*Author: Saulot*)
- [Incorporating m68k assembly code (GNU GAS) in GCC C/C++ programs ](<https://bus-error.nokturnal.pl/article2-Incorporating-m68k-assembly-code-GNU-GAS-in-GCC-C-C-programs>) (*Authors: V. Rivière & Pawel Goralski*)
- VASM: <http://sun.hasenbraten.de/vasm>
- Using VASM: <https://www.chibiakumas.com/z80/vasm.php>
- Dr. Volker Barthelmann's Compiler Page: <http://www.compilers.de/>
- Hatari: <https://hatari.tuxfamily.org/>
- EmuTOS: <https://emutos.sourceforge.io/>
- M68K programming: <https://www.chibiakumas.com/68000/>
- Vretrocomputing YouTube channel: <https://www.youtube.com/c/Vretrocomputing>
- Vretrocomputing Facebook page: <https://www.facebook.com/Vretrocomputing/>
