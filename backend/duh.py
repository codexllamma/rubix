import os
import random

# Reference Solution to generate accurate output files
def solve_grid_simulation(n, m, k, grid, s):
    r, c = 0, 0
    dirs = {'U': (-1, 0), 'D': (1, 0), 'L': (0, -1), 'R': (0, 1)}
    
    for move in s:
        dr, dc = dirs[move]
        nr, nc = r + dr, c + dc
        if 0 <= nr < n and 0 <= nc < m and grid[nr][nc] == '.':
            r, c = nr, nc
    return f"{r + 1} {c + 1}"

def write_test_case(tc_id, test_data):
    """
    Writes individual input and output files: input_01.txt, output_01.txt, etc.
    """
    in_file = f"input_{tc_id:02d}.txt"
    out_file = f"output_{tc_id:02d}.txt"

    with open(in_file, 'w') as f_in, open(out_file, 'w') as f_out:
        num_sub_cases = len(test_data)
        f_in.write(f"{num_sub_cases}\n")
        
        for N, M, K, grid, S in test_data:
            f_in.write(f"{N} {M} {K}\n")
            for row in grid:
                f_in.write(f"{row}\n")
            f_in.write(f"{S}\n")
            
            # Compute ground-truth output
            res = solve_grid_simulation(N, M, K, grid, S)
            f_out.write(f"{res}\n")

def main():
    print("Generating Test Cases...")

    # --- Test Case 1: Simple Sample Case ---
    tc1 = [(
        3, 3, 10,
        [
            "..#",
            ".#.",
            "..."
        ],
        "RRDDLLUURR"
    )]
    write_test_case(1, tc1)

    # --- Test Case 2: Boundary and Trap Checks ---
    tc2 = [(
        2, 2, 20,
        [
            ".#",
            "##"
        ],
        "RRRRDDDDLLLLUUUUUUUU"
    )]
    write_test_case(2, tc2)

    # --- Test Case 3: 1D Corridor ---
    tc3_grid = ["." + "#" * 48 + "." * 50]
    tc3_s = "R" * 100 + "L" * 50 + "R" * 200
    tc3 = [(1, 99, len(tc3_s), tc3_grid, tc3_s)]
    write_test_case(3, tc3)

    # --- Test Case 4: Pure TLE Trap for Slicing O(K^2) [K = 100,000] ---
    tc4_grid = ["..", ".."]
    tc4_s = "RULD" * 25000
    tc4 = [(2, 2, 100000, tc4_grid, tc4_s)]
    write_test_case(4, tc4)

    # --- Test Case 5: Large Grid Stress (1000 x 900) + High K ---
    N5, M5, K5 = 1000, 900, 100000
    # Spiral/Open grid
    grid5 = ["." * M5 for _ in range(N5)]
    # Add scattered walls (20% density)
    random.seed(42)
    for r in range(N5):
        row_chars = list(grid5[r])
        for c in range(M5):
            if (r != 0 or c != 0) and random.random() < 0.2:
                row_chars[c] = '#'
        grid5[r] = "".join(row_chars)
    
    moves5 = "".join(random.choices(['U', 'D', 'L', 'R'], k=K5))
    tc5 = [(N5, M5, K5, grid5, moves5)]
    write_test_case(5, tc5)

    # --- Test Case 6: High Frequency of Subcases (I/O stress) ---
    tc6 = []
    # 50 cases of 100x100 grids with K=10,000
    for _ in range(50):
        N6, M6, K6 = 100, 100, 10000
        grid6 = ["." * M6 for _ in range(N6)]
        moves6 = "".join(random.choices(['U', 'D', 'L', 'R'], k=K6))
        tc6.append((N6, M6, K6, grid6, moves6))
    write_test_case(6, tc6)

    print("All 6 test case files (input_01.txt -> input_06.txt) created successfully.")

if __name__ == '__main__':
    main()