from quiz.models import Question

Question.objects.all().delete()  # clears your test question

DATA = {
    'easy': [
        ("What is the capital of France?", "Berlin", "Madrid", "Paris", "Rome", "c"),
        ("What is 2 + 2 * 3?", "8", "12", "10", "6", "a"),
        ("Which planet is called the Red Planet?", "Venus", "Mars", "Jupiter", "Saturn", "b"),
        ("HTML stands for?", "Hyper Text Markup Language", "High Text Machine Language", "Hyper Tool Multi Language", "Home Text Markup Level", "a"),
        ("Which keyword defines a function in Python?", "func", "define", "def", "function", "c"),
        ("Which is the largest ocean?", "Atlantic", "Indian", "Arctic", "Pacific", "d"),
        ("Which is the Python file extension?", ".py", ".pt", ".python", ".pyt", "a"),
        ("How many days are in a leap year?", "365", "366", "364", "367", "b"),
        ("Which symbol starts a comment in Python?", "//", "#", "/*", "--", "b"),
        ("CSS is used for?", "Styling web pages", "Storing data", "Running servers", "Testing code", "a"),
    ],
    'medium': [
        ("Which Python type is immutable?", "list", "dict", "tuple", "set", "c"),
        ("HTTP status code for 'Not Found'?", "200", "301", "404", "500", "c"),
        ("ORM stands for?", "Object Read Method", "Object Relational Mapping", "Online Resource Manager", "Ordered Row Model", "b"),
        ("Which React hook manages state?", "useEffect", "useState", "useRef", "useMemo", "b"),
        ("Command to create a Django project?", "django-admin startproject", "django new", "python create project", "manage.py init", "a"),
        ("Which SQL clause filters rows?", "ORDER BY", "GROUP BY", "WHERE", "JOIN", "c"),
        ("What does len([1, 2, 3]) return?", "2", "3", "4", "Error", "b"),
        ("JSON stands for?", "Java Standard Output Notation", "JavaScript Online Node", "Joined Server Object Network", "JavaScript Object Notation", "d"),
        ("Which HTTP method usually creates a resource?", "GET", "POST", "DELETE", "HEAD", "b"),
        ("Which Django file holds URL routes?", "models.py", "views.py", "urls.py", "admin.py", "c"),
    ],
    'hard': [
        ("Time complexity of binary search?", "O(n)", "O(log n)", "O(n log n)", "O(1)", "b"),
        ("In JavaScript, typeof null returns?", "null", "undefined", "object", "number", "c"),
        ("Which Django ORM method reduces N+1 queries for foreign keys?", "select_related", "filter", "exclude", "values", "a"),
        ("What does Python's GIL do?", "Lets one thread run Python bytecode at a time", "Speeds up all threads", "Encrypts memory", "Manages imports", "a"),
        ("HTTP status for missing/invalid credentials?", "400", "403", "401", "405", "c"),
        ("useEffect(fn, []) runs...", "After every render", "Once after the first render", "Never", "Only on unmount", "b"),
        ("Which SQL join keeps all left-table rows even without a match?", "INNER JOIN", "LEFT JOIN", "CROSS JOIN", "SELF JOIN", "b"),
        ("What does bool([]) return in Python?", "True", "False", "None", "Error", "b"),
        ("Which JWT part holds the claims?", "Header", "Payload", "Signature", "Footer", "b"),
        ("Which Python keyword creates a generator?", "yield", "return", "lambda", "async", "a"),
    ],
}

for diff, items in DATA.items():
    for t, a, b, c, d, correct in items:
        Question.objects.create(text=t, option_a=a, option_b=b, option_c=c,
                                option_d=d, correct_option=correct, difficulty=diff)

print("Questions in DB:", Question.objects.count())