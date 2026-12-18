# CLA Virtual Lab | Carry Look-Ahead Adder Simulator

An interactive, browser-based Virtual Laboratory for understanding and exploring **Carry Look-Ahead Adders (CLA)** through real-time binary arithmetic, circuit visualization, signal propagation, and performance analysis.

The project demonstrates how Generate and Propagate signals eliminate the serial dependency of Ripple Carry Adders and enable faster binary addition through hierarchical look-ahead logic.

---

## Overview

The CLA Virtual Lab is an educational simulation platform designed to make the internal working of Carry Look-Ahead Adders easier to understand through interactive experimentation.

Students can enter binary operands, inspect individual Generate and Propagate signals, visualize carry computation, explore multi-level CLA architectures, and compare the propagation delays of Ripple Carry and Carry Look-Ahead Adders.

The platform supports operand widths of **4, 8, 16, and 32 bits**, with a hierarchical architecture using 4-bit CLA blocks and second-level look-ahead logic.

## Key Features

- **Interactive Binary Addition:** Perform binary addition with configurable operand widths and carry-in.
- **Generate & Propagate Visualization:** Inspect G and P signals for every individual bit.
- **4-Bit CLA Circuit:** Explore the internal circuit architecture and expanded carry equations.
- **Hierarchical CLA Architecture:** Simulate 8-bit, 16-bit, and 32-bit adders using 4-bit blocks and second-level look-ahead.
- **Step-by-Step Simulation:** Play, pause, reset, and manually navigate through the stages of carry computation.
- **Signal Arrival Animation:** Visualize Generate, Propagate, Carry, and Sum signal arrival times.
- **Configurable Gate Delays:** Experiment with AND, OR, and XOR gate delays.
- **RCA vs CLA Comparison:** Compare circuit behavior, carry generation, and critical-path delays.
- **Performance Analysis:** Explore delay-versus-width graphs and speedup comparisons.
- **Interactive Learning Modules:** Includes theory, procedure, pretest, posttest, references, and contributors.
- **Progress Tracking:** Saves quiz scores and procedure completion using browser localStorage.
