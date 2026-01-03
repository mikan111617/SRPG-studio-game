
/*--------------------------------------------------------------------------
  
  root.getGraphicsManager().getCanvas()を呼び出すことで、四角形の描画などを行います。
  
  作成者:
  サファイアソフト
  http://srpgstudio.com/
  
  更新履歴:
  2017/04/28 公開
  
--------------------------------------------------------------------------*/

(function() {

var CanvasDemonstrator = {
	_groupArray: null,
	
	setup: function() {
		var i, count;
		
		this._groupArray = [];
		this._configureUnitParameters(this._groupArray);
		
		count = this._groupArray.length;
		for (i = 0; i < count; i++) {
			this._groupArray[i].setupShape();
		}
	},
	
	move: function() {
		var i;
		var count = this._groupArray.length;
		
		for (i = 0; i < count; i++) {
			this._groupArray[i].moveShape();
		}
	},
	
	draw: function() {
		var i;
		var count = this._groupArray.length;
		
		for (i = 0; i < count; i++) {
			this._groupArray[i].drawShape();
		}
	},
	
	_configureUnitParameters: function(groupArray) {
		groupArray.appendObject(CanvasShape.Rectangle);
		groupArray.appendObject(CanvasShape.RoundedRectangle);
		groupArray.appendObject(CanvasShape.Ellipse);
		groupArray.appendObject(CanvasShape.Line);
		groupArray.appendObject(CanvasShape.Bezier);
		groupArray.appendObject(CanvasShape.Arc);
	}
};

var BaseShape = defineObject(BaseObject,
{
	setupShape: function() {
	},
	
	moveShape: function() {
	},
	
	drawShape: function() {
	}
}
);

var CanvasShape = {};

CanvasShape.Rectangle = defineObject(BaseShape,
{
	drawShape: function() {
		var x = 32;
		var y = 32;
		var width = 160;
		var height = 160;
		var canvas = root.getGraphicsManager().getCanvas();
		var color = 0x0000ff;
		var alpha = 100;
		var strokeColor = 0xffffff;
		var strokeAlpha = 255;
		var strokeWeight = 3;
		var isStrokeFirst = false;
		
		// 内部の色を設定
		canvas.setFillColor(color, alpha);
		
		// 枠線の情報を設定
		canvas.setStrokeInfo(strokeColor, strokeAlpha, strokeWeight, isStrokeFirst);
		
		// 四角形の描画
		canvas.drawRectangle(x, y, width, height);
	}
}
);

CanvasShape.RoundedRectangle = defineObject(BaseShape,
{
	_gradientLinear: null,
	
	setupShape: function() {
		var color1 = 0xffff00;
		var alpha1 = 200;
		var color2 = 0x0000ff;
		var alpha2 = 200;
		var canvas = root.getGraphicsManager().getCanvas();
		
		// GradientType.LINEARを指定することで、線形のグラデーションオブジェクトを作成する
		this._gradientLinear = canvas.createGradient();
		this._gradientLinear.beginGradient(GradientType.LINEAR);
		this._gradientLinear.addColor(color1, alpha1);
		this._gradientLinear.addColor(color2, alpha2);
		this._gradientLinear.endGradient();
	},
	
	drawShape: function() {
		var x = 256;
		var y = 32;
		var width = 160;
		var height = 160;
		var radiusX = 30;
		var radiusY = 30;
		var canvas = root.getGraphicsManager().getCanvas();
		
		// グラデーションオブジェクトを指定した場合は、setFillColorを呼び出す必要はない
		canvas.setGradient(this._gradientLinear);
		
		// 角が丸い四角形を描画
		canvas.drawRoundedRectangle(x, y, width, height, radiusX, radiusY);
	}
}
);

CanvasShape.Ellipse = defineObject(BaseShape,
{
	_gradientRadial: null,
	
	setupShape: function() {
		var color1 = 0xff00ff;
		var alpha1 = 200;
		var color2 = 0x00ffff;
		var alpha2 = 200;
		var canvas = root.getGraphicsManager().getCanvas();
		
		// GradientType.RADIALを指定することで、放射線のグラデーションオブジェクトを作成する
		this._gradientRadial = canvas.createGradient();
		this._gradientRadial.beginGradient(GradientType.RADIAL);
		this._gradientRadial.addColor(color1, alpha1);
		this._gradientRadial.addColor(color2, alpha2);
		this._gradientRadial.endGradient();
	},
	
	drawShape: function() {
		var x = 448;
		var y = 32;
		var width = 160;
		var height = 160;
		var canvas = root.getGraphicsManager().getCanvas();
		
		canvas.setGradient(this._gradientRadial);
		
		// 楕円を描画
		canvas.drawEllipse(x, y, width, height);
	}
}
);

CanvasShape.Line = defineObject(BaseShape,
{
	drawShape: function() {
		var x1 = 32;
		var y1 = 256;
		var x2 = 192;
		var y2 = 416;
		var x3 = 192;
		var y3 = 256;
		var x4 = 32;
		var y4 = 416;
		var canvas = root.getGraphicsManager().getCanvas();
		var color = 0x20ff20;
		var alpha = 160;
		var weight = 20;
		
		// 線の場合は常にsetFillColor
		canvas.setFillColor(color, alpha);
		canvas.drawLine(x1, y1, x2, y2, weight);
		
		canvas.setFillColor(color, alpha);
		canvas.drawLine(x3, y3, x4, y4, weight);
	}
}
);

CanvasShape.Bezier = defineObject(BaseShape,
{
	_figure: null,
	
	setupShape: function() {
		var canvas = root.getGraphicsManager().getCanvas();
		
		this._figure = canvas.createFigure();
		this._figure.beginFigure(0, 0);
		this._figure.addLine(160, 0);
		this._figure.addBezier(128, 32, 128, 128, 160, 160);
		this._figure.addLine(0, 160);
		this._figure.addBezier(32, 128, 32, 32, 0, 0);
		this._figure.endFigure();
	},
	
	drawShape: function() {
		var x = 256;
		var y = 256;
		var canvas = root.getGraphicsManager().getCanvas();
		var color = 0xffff00;
		var alpha = 140;
		var strokeColor = 0x0;
		var strokeAlpha = 255;
		var strokeWeight = 6;
		var isStrokeFirst = false;
		
		canvas.setStrokeInfo(strokeColor, strokeAlpha, strokeWeight, isStrokeFirst);
		canvas.setFillColor(color, alpha);
		canvas.drawFigure(x, y, this._figure);
	}
}
);

CanvasShape.Arc = defineObject(BaseShape,
{
	_figure: null,
	
	setupShape: function() {
		var x = 160;
		var y = 0;
		var radiusX = 80;
		var radiusY = 80;
		var canvas = root.getGraphicsManager().getCanvas();
		
		this._figure = canvas.createFigure();
		this._figure.beginFigure(0, 0);
		this._figure.addArc(x, y, radiusX, radiusY);
		this._figure.endFigure();
	},
	
	drawShape: function() {
		var x = 448;
		var y = 320;
		var canvas = root.getGraphicsManager().getCanvas();
		var color = 0xff00ff;
		var alpha = 140;
		var strokeColor = 0xffffff;
		
		canvas.setFillColor(color, alpha);
		canvas.drawFigure(x, y, this._figure);
	}
}
);

var alias1 = MapLayer.prepareMapLayer;
MapLayer.prepareMapLayer = function() {
	alias1.call(this);
	CanvasDemonstrator.setup();
};

var alias2 = MapLayer.moveMapLayer;
MapLayer.moveMapLayer = function() {
	alias2.call(this);
	CanvasDemonstrator.move();
};

var alias3 = MapLayer.drawMapLayer;
MapLayer.drawMapLayer = function() {
	alias3.call(this);
	CanvasDemonstrator.draw();
};

})();
