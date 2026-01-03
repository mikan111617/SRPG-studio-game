/*--------------------------------------------------------------------------

修正内容
18/10/01  仕様変更した迎撃スキルとの競合部分を修正
19/06/21  索敵マップの敵ターン（同盟ターン）でスキップすると敵の移動が上手く行われないバグを修正
20/06/03  すり抜け処理・視界外の敵と接触した場合は経路を戻って配置する処理に対応
20/06/12  移動完了時にエラーが出る事があるバグに対応
22/02/06  スキップ時、敵が自軍にぶつかった場合にエラーが出るバグに対応

■対応バージョン
SRPG Studio Version:1.258

--------------------------------------------------------------------------*/

(function () {

//-------------------------------------------------------
// 設定
//-------------------------------------------------------




//-------------------------------------------------------
// 以下、プログラム
//-------------------------------------------------------

    var alias1 = SimulateMove.startMove;
    SimulateMove.startMove = function (unit, moveCource) {
        NowMovingUnit = unit;
        alias1.call(this, unit, moveCource);
    };

    var alias2 = SimulateMove.moveUnit;
    SimulateMove.moveUnit = function () {
        var x, y, pos;
        var saveX = this._xPixel;
        var saveY = this._yPixel;
        var dx = this._dxSpeedValue;
        var dy = this._dySpeedValue;
        var chipWidth = GraphicsFormat.MAPCHIP_WIDTH;
        var chipHeight = GraphicsFormat.MAPCHIP_HEIGHT;
        var state = CurrentMap.getSearchState();
        var unit = this._unit;

        if (state !== SearchStateType.NOTSEARCH) {

            if (this._isMoveFinal) {
                return MoveResult.END;
            }

			// 一時停止時はそのまま終了
			if( this._isPause == true ) {
				return MoveResult.CONTINUE;
			}

            if (DataConfig.isHighPerformance()) {
                dx /= 2;
                dy /= 2;
            }

            this._controlScroll(dx, dy);

            this._xPixel += XPoint[this._unit.getDirection()] * dx;
            this._yPixel += YPoint[this._unit.getDirection()] * dy;
            x = Math.floor(this._xPixel / chipWidth);
            y = Math.floor(this._yPixel / chipHeight);

            if (CurrentMap.checkInvisibleUnit(x, y, unit.getUnitType())) {
                ForcedWaitUnit = this._unit;
			    pos = this._roopBackPos(x, y, this._moveCount, this._moveCource);
				if( pos == null ) {
	                this._xPixel = saveX;
	                this._yPixel = saveY;
	                x = Math.floor(this._xPixel / chipWidth);
	                y = Math.floor(this._yPixel / chipHeight);
				}
				else {
	                x = pos.x;
	                y = pos.y;
				}
                this._unit.setMapX(x);
                this._unit.setMapY(y);
                this._endMove(this._unit);
                return MoveResult.END;
            }

            if ((this._xPixel % chipWidth) === 0 && (this._yPixel % chipHeight) === 0) {
                this._playMovingSound();
                this._moveCount++;
				// 最後まで移動したら
                if (this._moveCount === this._moveMaxCount) {
                    x = Math.floor(this._xPixel / chipWidth);
                    y = Math.floor(this._yPixel / chipHeight);
                    this._unit.setMapX(x);
                    this._unit.setMapY(y);
//                    this._endMove(this._unit);
//                    return MoveResult.END;
					// 迎撃されたら一時停止
					if(typeof SimulateMove._checkInterceptEvent !== 'undefined' && this._checkInterceptEvent(this._moveCount)) {
						this._pauseMove(this._unit);
						return MoveResult.PAUSE;
					}
					// 最後まで移動したら終了
					else {
						this._endMove(this._unit);
						return MoveResult.END;
					}
                }
				// 迎撃されたら一時停止
				else if(typeof SimulateMove._checkInterceptEvent !== 'undefined' && this._checkInterceptEvent(this._moveCount)) {
					x = Math.floor(this._xPixel / chipWidth);
					y = Math.floor(this._yPixel / chipHeight);
					this._unit.setMapX(x);
					this._unit.setMapY(y);
					this._pauseMove(this._unit);
					return MoveResult.PAUSE;
				} 
                else {
                    this._unit.setDirection(this._moveCource[this._moveCount]);
                }
            }

            this._unitCounter.moveUnitCounter();

            return MoveResult.CONTINUE;

        } else {
            return alias2.call(this);
        }
    };

	// 敵にぶつかった場合、移動経路を辿りながらユニットが存在しない場所へ戻る
    SimulateMove._roopBackPos = function (x, y, moveCount, moveCource) {
		var i, direction, pos;
		
		for( i = moveCount;i >= 0;i-- ) {
			direction = moveCource[i];
			x -= XPoint[direction];
			y -= YPoint[direction];
			
			if( !PosChecker.getUnitFromPos(x, y) ) {
				pos = createPos(x, y);
				return pos;
			}
		}
		
		return null;
	}

    var alias3 = SimulateMove._endMove;
    SimulateMove._endMove = function (unit) {
        NowMovingUnit = null;
        alias3.call(this, unit);
    };

    var alias4 = SimulateMove._controlScroll;
    SimulateMove._controlScroll = function (dx, dy) {
        var x, y;
        var chipWidth = GraphicsFormat.MAPCHIP_WIDTH;
        var chipHeight = GraphicsFormat.MAPCHIP_HEIGHT;
        var index;
        var unitType = VisibleType;

        if (CurrentMap.getSearchState() === SearchStateType.NOTSEARCH) {
            alias4.call(this, dx, dy);
            return;
        }

        // 自軍の場合は、移動前に目的地まで既にスクロールしているはず
        if (this._unit.getUnitType() === UnitType.PLAYER) {
            return;
        }

        index = CurrentMap.getIndex(Math.floor(this._xPixel / chipWidth), Math.floor(this._yPixel / chipHeight));

        //見えないならばリターン
        if (!CurrentMap.isVisible(index, unitType)) {
            return;
        }

        // 移動力が高い敵及び同盟ユニットは、移動時に画面から見えなくなることがある。
        // スクロール値を調整することでこれを防ぐ
        if (!MapView.isVisiblePixel(this._xPixel, this._yPixel)) {
            x = root.getCurrentSession().getScrollPixelX();
            y = root.getCurrentSession().getScrollPixelY();

            x += XPoint[this._unit.getDirection()] * dx;
            y += YPoint[this._unit.getDirection()] * dy;

            root.getCurrentSession().setScrollPixelX(x);
            root.getCurrentSession().setScrollPixelY(y);
        }
    };

    var alias5 = SimulateMove.drawUnit;
    SimulateMove.drawUnit = function () {
        var chipWidth = GraphicsFormat.MAPCHIP_WIDTH;
        var chipHeight = GraphicsFormat.MAPCHIP_HEIGHT;
        var x = Math.floor(this._xPixel / chipWidth);
        var y = Math.floor(this._yPixel / chipHeight);
        var index = CurrentMap.getIndex(x, y);

		if (!this._isMoveFinal) {
	        if (!CurrentMap.isVisible(index, VisibleType) && this._unit.getUnitType() !== VisibleType) {
	            return;
	        }
		}

        alias5.call(this);
    };

    var alias6 = SimulateMove.skipMove;
    SimulateMove.skipMove = function (unit, moveCource) {
        var direction, pos;
        var x;
        var y;
        var type = unit.getUnitType();
        var count;

        if (CurrentMap.getSearchState() === SearchStateType.NOTSEARCH) {
            alias6.call(this, unit, moveCource);
            return;
        }

        x = unit.getMapX();					// 初期xy座標セット（なかったので入れた）
        y = unit.getMapY();
        count = moveCource.length;
        for (var i = 0; i < count; i++) {
            direction = moveCource[i];
            x += XPoint[direction];
            y += YPoint[direction];
            if (CurrentMap.checkInvisibleUnit(x, y, type)) {
                ForcedWaitUnit = unit;
			    pos = this._roopBackPos(x, y, i, moveCource);
//root.log(unit.getName()+' x:'+x+' y:'+y+'でぶつかった');		// デバッグログ表示用（敵や同盟が暗闇を見通せない設定でぶつかった時）
				if( pos == null ) {
	                x -= XPoint[direction];
	                y -= YPoint[direction];
				}
				else {
	                x = pos.x;
	                y = pos.y;
				}
//                unit.setMapX(x);			// ここでだけセットすると、途中で敵とかにぶつかって処理が終わった時だけうまくいって
//                unit.setMapY(y);			// 正常終了時におかしくなるので、breakした先でセットするよう変更
//                this._endMove(unit);
                break;
            }
        }
        unit.setMapX(x);					// こっちになかったので追加
        unit.setMapY(y);
        this._endMove(unit);
//root.log(unit.getName()+' x:'+x+' y:'+y);						// デバッグログ表示用（最終位置更新）
    };
})();