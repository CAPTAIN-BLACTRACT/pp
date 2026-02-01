import { Component, signal, computed } from '@angular/core';
import {CommonModule} from '@angular/common';
@Component({
  selector: 'app-root',
  standalone:true,
  imports: [CommonModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  gridSize = 20;
  tool: 'brush' | 'bucket' = 'brush';

  setTool(t:'brush' | 'bucket'){
    this.tool=t;
  }

  handleInteraction(index: number){
    if(this.tool === 'brush'){
      this.startPainting(index);
    }else{
      this.fill(index);
    }
  }
  fill(startIndex:number){
    const targetColor = this.pixels()[startIndex];
    const newColor =  this.selectedColor();

    if(targetColor === newColor){
      return;

    }

    this.pixels.update(current=>{
      const newPixels = [...current];
      const stack= [startIndex];
      const size = this.gridSize;

      while(stack.length > 0){
        const i = stack.pop()!;

        if(newPixels[i]!== targetColor) continue;

        newPixels[i] = newColor;

        const row = Math.floor(i/size);
        const col = i%size;

        if(row>0){
          stack.push(i-size);

        }
        if(row<size-1) stack.push(i+size);

        if(col>0) stack.push(i-1);

        if(col<size-1) stack.push(i+1);
      }
      return newPixels;
    });
  }
  palette = ['#000000','#ffffff','#ff0000','#00ff00','#0000ff','#00ffff','#ff00ff'];
  isDragging = false;

  pixels = signal<string[]>(Array(this.gridSize*this.gridSize).fill('#ffffff'));

  selectedColor= signal('#000000');

  setColor(color: string){
    this.selectedColor.set(color);

  }
  clearBoard(){
    this.pixels.set(Array(this.gridSize*this.gridSize).fill('#ffffff'));
  }

  changeColor(event: Event){
    const input = event.target as HTMLInputElement;
    this.selectedColor.set(input.value);
  }

  paintPixel(index:number){
    this.pixels.update(current=>{
      const newPixels = [...current];
      newPixels[index]=this.selectedColor();
      return newPixels;
    });
  }

  startPainting(index:number){
    this.isDragging = true;
    this.paintPixel(index);
  }

  onMouseEnter(index:number){
    if(this.isDragging){
      this.paintPixel(index);
    }
  }
  stopPainting(){
    this.isDragging = false;
  }

  saveArt(){
    const data= JSON.stringify(this.pixels());

    navigator.clipboard.writeText(data).then(()=>{
      alert('Art copied to clipboard. paste it somewhere');
    });
  }

  loadArt(){
    const code= prompt('paste your code here');
    if(code){
      try{
        const parsed= JSON.parse(code);
        if(Array.isArray(parsed) && parsed.length === this.gridSize*this.gridSize ){
          this.pixels.set(parsed);
        }else{
          alert('invalid code');
        }
      }catch(e){
        alert('couldnt read code');
      }
    }
  }
}
