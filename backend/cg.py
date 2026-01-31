class cgpa_calculator:
    def __init__(self,number_of_subject):
        self.number_of_subject = number_of_subject
        self.total_marks = []
        self.your_marks = []
        self.credits = []
        self.pointer = []

        for i  in range(0,number_of_subject):
            marks = float(input(f"Enter the total marks for subject {i+1}:"))
            marks1 = float(input(f"Enter your marks for subject {i+1}:"))
            credit = float(input(f"Enter the total credits for subject {i+1}:"))

            self.total_marks.append(marks)
            self.your_marks.append(marks1)
            self.credits.append(credit)
             
        for i in range(0,number_of_subject):
            total_credits = 0
            x = (self.your_marks[i] / self.total_marks[i]) * 100
            print(f"percentage : {x}")
            if x >= 90:
                pointer = 10
            elif 80 <= x < 90:
                pointer = 9
            elif 70 <= x < 80:
                pointer = 8
            elif 60 <= x < 70:
                pointer = 7
            elif 55 <= x < 60:
                pointer = 6
            elif 50 <= x < 55:
                pointer = 5
            elif 40 <= x < 50:
                pointer = 4
            else:
                pointer = 0
            self.pointer.append(pointer)
            print(f"pointer : {pointer}")
            
        z = 0
        y = 0    
        for i  in range(number_of_subject):
            y = (self.pointer[i] * self.credits[i])
            z = z + y
            total_credits += self.credits[i]
            print(f"y : {y}")    
            print(f"z : {z}")
        print(f"total credit:{total_credits}")

        cgpa = z / total_credits
        print(f"Your cgpa:{cgpa}")

number_of_subject = int(input("Enter the number of subject:"))
c1 = cgpa_calculator(number_of_subject)


        