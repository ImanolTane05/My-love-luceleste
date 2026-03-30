from PIL import Image

def remove_white_bg(input_path, output_path, tolerance=220):
    img = Image.open(input_path).convert("RGBA")
    datas = img.getdata()
    newData = []
    
    for item in datas:
        # Check if pixel is white-ish
        if item[0] > tolerance and item[1] > tolerance and item[2] > tolerance:
            newData.append((255, 255, 255, 0)) # transparent
        else:
            newData.append(item)
            
    img.putdata(newData)
    img.save(output_path, "PNG")

remove_white_bg("public/tree.png", "public/tree_transparent.png", tolerance=200)
remove_white_bg("public/petal.png", "public/petal_transparent.png", tolerance=235)
print("Backgrounds removed.")
