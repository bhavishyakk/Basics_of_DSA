// ===================== MODULE REGISTRY =====================
const NAV = [
  { group:"Home", items:[ {id:"home", label:"Home", glyph:"⌂"} ] },
  { group:"Linear Structures", items:[
    {id:"array", label:"Array", glyph:"[ ]"},
    {id:"linkedlist", label:"Linked List", glyph:"→"},
    {id:"stack", label:"Stack", glyph:"▥"},
    {id:"queue", label:"Queue", glyph:"▤"},
  ]},
  { group:"Trees", items:[
    {id:"bst", label:"Binary Search Tree", glyph:"▲"},
  ]},
  { group:"Algorithms", items:[
    {id:"sorting", label:"Sorting", glyph:"≡"},
    {id:"searching", label:"Searching", glyph:"⌕"},
    {id:"recursion", label:"Recursion", glyph:"ƒ"},
  ]},
  { group:"Practice", items:[
    {id:"quiz", label:"Quiz", glyph:"?"},
  ]},
];

const SEARCH_INDEX = NAV.flatMap(g=>g.items.filter(i=>i.id!=="home").map(i=>({...i, group:g.group})));

// ===================== COMPLEXITY / PSEUDOCODE REFERENCE =====================
const REFERENCE = {
  array: {
    insert:{time:"O(n)", space:"O(1)", note:"Shifting required for insert at arbitrary index."},
    delete:{time:"O(n)", space:"O(1)", note:"Shifting required after removal."},
    search:{time:"O(n)", space:"O(1)", note:"Linear scan, unsorted array."},
    update:{time:"O(1)", space:"O(1)", note:"Direct index access."},
    traverse:{time:"O(n)", space:"O(1)", note:"Visit every element once."}
  },
  linkedlist: {
    insertBeginning:{time:"O(1)", space:"O(1)"},
    insertEnd:{time:"O(n)", space:"O(1)"},
    insertPosition:{time:"O(n)", space:"O(1)"},
    delete:{time:"O(n)", space:"O(1)"},
    search:{time:"O(n)", space:"O(1)"}
  },
  stack:{ push:{time:"O(1)",space:"O(1)"}, pop:{time:"O(1)",space:"O(1)"}, peek:{time:"O(1)",space:"O(1)"} },
  queue:{ enqueue:{time:"O(1)",space:"O(1)"}, dequeue:{time:"O(1)",space:"O(1)"}, front:{time:"O(1)",space:"O(1)"} },
  bst:{
    insert:{time:"O(log n) avg / O(n) worst",space:"O(1)"},
    delete:{time:"O(log n) avg / O(n) worst",space:"O(1)"},
    search:{time:"O(log n) avg / O(n) worst",space:"O(1)"},
    traverse:{time:"O(n)",space:"O(h)"}
  },
  sorting:{
    bubble:{time:"O(n²)",space:"O(1)", best:"O(n)"},
    selection:{time:"O(n²)",space:"O(1)", best:"O(n²)"},
    insertion:{time:"O(n²)",space:"O(1)", best:"O(n)"},
    merge:{time:"O(n log n)",space:"O(n)", best:"O(n log n)"},
    quick:{time:"O(n log n) avg / O(n²) worst",space:"O(log n)", best:"O(n log n)"}
  },
  searching:{
    linear:{time:"O(n)",space:"O(1)"},
    binary:{time:"O(log n)",space:"O(1)", note:"Requires sorted array."}
  }
};

const PSEUDOCODE = {
  array_insert:`function insertAt(arr, index, value):
    for i = arr.length downTo index+1:
        arr[i] = arr[i-1]      // shift right
    arr[index] = value
    arr.length += 1`,
  array_delete:`function deleteAt(arr, index):
    for i = index to arr.length-2:
        arr[i] = arr[i+1]      // shift left
    arr.length -= 1`,
  array_search:`function search(arr, target):
    for i = 0 to arr.length-1:
        if arr[i] == target: return i
    return -1`,
  array_update:`function update(arr, index, value):
    arr[index] = value   // O(1) direct access`,
  array_traverse:`function traverse(arr):
    for i = 0 to arr.length-1:
        visit(arr[i])`,
  ll_insertBeginning:`function insertBeginning(list, value):
    node = new Node(value)
    node.next = list.head
    list.head = node`,
  ll_insertEnd:`function insertEnd(list, value):
    node = new Node(value)
    if list.head == null: list.head = node; return
    cur = list.head
    while cur.next != null: cur = cur.next
    cur.next = node`,
  ll_insertPosition:`function insertAt(list, pos, value):
    node = new Node(value)
    if pos == 0: node.next = list.head; list.head = node; return
    cur = list.head
    for i = 0 to pos-2: cur = cur.next
    node.next = cur.next
    cur.next = node`,
  ll_delete:`function deleteNode(list, value):
    if list.head.value == value: list.head = list.head.next; return
    cur = list.head
    while cur.next != null and cur.next.value != value:
        cur = cur.next
    if cur.next != null: cur.next = cur.next.next`,
  ll_search:`function search(list, value):
    cur = list.head
    while cur != null:
        if cur.value == value: return true
        cur = cur.next
    return false`,
  stack_push:`function push(stack, value):
    stack.append(value)   // O(1)`,
  stack_pop:`function pop(stack):
    return stack.removeLast()   // O(1)`,
  queue_enqueue:`function enqueue(queue, value):
    queue.addRear(value)   // O(1)`,
  queue_dequeue:`function dequeue(queue):
    return queue.removeFront()   // O(1)`,
  bst_insert:`function insert(node, value):
    if node == null: return new Node(value)
    if value < node.value: node.left = insert(node.left, value)
    else: node.right = insert(node.right, value)
    return node`,
  bst_search:`function search(node, value):
    if node == null: return false
    if node.value == value: return true
    if value < node.value: return search(node.left, value)
    return search(node.right, value)`,
  bst_delete:`function delete(node, value):
    if node == null: return null
    if value < node.value: node.left = delete(node.left, value)
    elif value > node.value: node.right = delete(node.right, value)
    else:
        if node.left == null: return node.right
        if node.right == null: return node.left
        succ = minValue(node.right)
        node.value = succ
        node.right = delete(node.right, succ)
    return node`,
  sort_bubble:`for i = 0 to n-1:
    for j = 0 to n-i-2:
        if arr[j] > arr[j+1]:
            swap(arr[j], arr[j+1])`,
  sort_selection:`for i = 0 to n-1:
    minIdx = i
    for j = i+1 to n-1:
        if arr[j] < arr[minIdx]: minIdx = j
    swap(arr[i], arr[minIdx])`,
  sort_insertion:`for i = 1 to n-1:
    key = arr[i]
    j = i-1
    while j >= 0 and arr[j] > key:
        arr[j+1] = arr[j]
        j -= 1
    arr[j+1] = key`,
  sort_merge:`function mergeSort(arr):
    if arr.length <= 1: return arr
    mid = arr.length / 2
    left = mergeSort(arr[0:mid])
    right = mergeSort(arr[mid:])
    return merge(left, right)`,
  sort_quick:`function quickSort(arr, lo, hi):
    if lo < hi:
        p = partition(arr, lo, hi)  // pivot
        quickSort(arr, lo, p-1)
        quickSort(arr, p+1, hi)`,
  search_linear:`function linearSearch(arr, target):
    for i = 0 to arr.length-1:
        if arr[i] == target: return i
    return -1`,
  search_binary:`function binarySearch(arr, target):
    lo, hi = 0, arr.length-1
    while lo <= hi:
        mid = (lo+hi)/2
        if arr[mid] == target: return mid
        elif arr[mid] < target: lo = mid+1
        else: hi = mid-1
    return -1`
};

// ===================== QUIZ BANK =====================
const QUIZ_BANK = [
  {q:"What is the time complexity of accessing an element by index in an array?", opts:["O(1)","O(n)","O(log n)","O(n²)"], a:0},
  {q:"Which data structure uses LIFO (Last In First Out) ordering?", opts:["Queue","Stack","Linked List","Array"], a:1},
  {q:"What is the worst-case time complexity of searching in an unbalanced BST?", opts:["O(1)","O(log n)","O(n)","O(n log n)"], a:2},
  {q:"Which sorting algorithm has the best average time complexity?", opts:["Bubble Sort","Selection Sort","Merge Sort","Insertion Sort"], a:2},
  {q:"Binary search requires the array to be:", opts:["Sorted","Unsorted","Doubly linked","Circular"], a:0},
  {q:"What is the space complexity of merge sort?", opts:["O(1)","O(log n)","O(n)","O(n²)"], a:2},
  {q:"In a singly linked list, what does the last node's 'next' point to?", opts:["The head","Itself","null","The middle node"], a:2},
  {q:"Which operation removes an element from the front of a queue?", opts:["Push","Pop","Enqueue","Dequeue"], a:3},
  {q:"What is the time complexity of inserting at the beginning of a linked list?", opts:["O(1)","O(n)","O(log n)","O(n²)"], a:0},
  {q:"Quick sort's worst-case time complexity occurs when:", opts:["The array is already sorted","The pivot is always the median","The pivot is always the smallest or largest element","The array has duplicate values"], a:2},
];
