/*--------------------------------------------------------------------------

修正内容
20/06/13  描画の高速化
20/07/19  描画の高速化対応時にCurrentMap.getSearchState()の呼び出し処理を誤っていたバグを修正
21/01/03  CTマップ対応を追加
21/01/04  照明アイテム使用後にセーブ→ロードすると照明アイテムによる視界の広がりがクリアされるバグを修正
21/10/04  若干高速化
22/04/28  エンコードをUTF8に変更
22/06/15  索敵マップで敵のステータスを見る時は、現在見える敵ユニットのみをリストにするよう変更
22/06/20  22/06/15の修正時にalias記述ミスがあり、救出後再移動でエラーが発生していたバグを修正
23/04/27  索敵マップでの自軍の移動キャンセル時にマーキング更新処理を追加

■対応バージョン
　SRPG Studio Version:1.280

--------------------------------------------------------------------------*/

(function () {

//-------------------------------------------------------
// 設定
//-------------------------------------------------------




//-------------------------------------------------------
// 以下、プログラム
//-------------------------------------------------------

    var alias1 = PlayerTurn._completeTurnMemberData;
    PlayerTurn._completeTurnMemberData = function () {
        var state = CurrentMap.getSearchState();
        if (state !== SearchStateType.NOTSEARCH) {

			if( typeof SpeedGovernor !== 'undefined' && SpeedGovernor.isCTMap() === true ) {
				var turnCount = root.getCurrentSession().getTurnCount();
				if( CurrentMap._nowTurn < turnCount ) {
					CurrentMap._nowTurn = turnCount;
					CurrentMap.updateData(UnSeenMapType.PLAYERMAP);
					CurrentMap.makeTotalMap();
				}
			}
			else {
				if( CurrentMap._isLoad !== true ) {
					CurrentMap.updateData(UnSeenMapType.PLAYERMAP);
				}
			}
			
			if( CurrentMap._isLoad == true ) {
					CurrentMap._isLoad = false;
			}
            CurrentMap.updateData(UnSeenMapType.PLAYERUNIT);
            CurrentMap.updateData(UnSeenMapType.ENEMYUNIT);
            CurrentMap.updateData(UnSeenMapType.ALLYUNIT);
        }

        alias1.call(this);
    };

    MapSequenceArea._TemporaryInvisibleUnitList = [];

    var alias2 = MapSequenceArea.moveSequence;
    MapSequenceArea.moveSequence = function () {
        var result;

        if (CurrentMap.getSearchState() !== SearchStateType.NOTSEARCH) {
            this._TemporaryInvisibleUnitList = CurrentMap.setInvisibleTemporary(UnitType.PLAYER);
        }

        result = alias2.call(this);

        if (CurrentMap.getSearchState() !== SearchStateType.NOTSEARCH) {
            this._TemporaryInvisibleUnitList = CurrentMap.endInvisibleTemporary(this._TemporaryInvisibleUnitList);
        }

        return result;
    };

    MapSequenceCommand._TemporaryInvisibleUnitList = [];

    var alias3 = MapSequenceCommand._completeSequenceMemberData;
    MapSequenceCommand._completeSequenceMemberData = function (parentTurnObject) {
        if (ForcedWaitUnit === this._targetUnit) {
            //強制待機ユニットを消滅させる
            ForcedWaitUnit = null;
            this._straightFlow.setStraightFlowData(parentTurnObject);
            //再移動はできない
            this._targetUnit.setMostResentMov(ParamBonus.getMov(this._targetUnit));

            this._pushFlowEntries(this._straightFlow);

            this._parentTurnObject.recordPlayerAction(true);

            // このユニットをイベントのアクティブとして設定する
            root.getCurrentSession().setActiveEventUnit(this._targetUnit);

            //コマンドモードには入らず、そのままフローモードに入る
            this._straightFlow.enterStraightFlow();
            this.changeCycleMode(MapSequenceCommandMode.FLOW);

            return;
        }

        if (CurrentMap.getSearchState() !== SearchStateType.NOTSEARCH) {
            this._TemporaryInvisibleUnitList = CurrentMap.setInvisibleTemporary(UnitType.PLAYER);
        }

        alias3.call(this, parentTurnObject);

        if (CurrentMap.getSearchState() !== SearchStateType.NOTSEARCH) {
            this._TemporaryInvisibleUnitList = CurrentMap.endInvisibleTemporary(this._TemporaryInvisibleUnitList);
        }
    };

    var alias4 = MapSequenceCommand.moveSequence;
    MapSequenceCommand.moveSequence = function () {
        var result;

        if (CurrentMap.getSearchState() !== SearchStateType.NOTSEARCH) {
            this._TemporaryInvisibleUnitList = CurrentMap.setInvisibleTemporary(UnitType.PLAYER);
        }

        result = alias4.call(this);

        if (CurrentMap.getSearchState() !== SearchStateType.NOTSEARCH) {
            this._TemporaryInvisibleUnitList = CurrentMap.endInvisibleTemporary(this._TemporaryInvisibleUnitList);
        }

        return result;
    };

    var alias5 = PlayerTurn._moveUnitCommand;
    PlayerTurn._moveUnitCommand = function () {
        var state = CurrentMap.getSearchState();

        if (state !== SearchStateType.NOTSEARCH) {
            var result = this._mapSequenceCommand.moveSequence();

            if (result === MapSequenceCommandResult.COMPLETE) {
                CurrentMap.updateData(UnSeenMapType.PLAYERUNIT);
                CurrentMap.updateData(UnSeenMapType.ENEMYUNIT);
                CurrentMap.updateData(UnSeenMapType.ALLYUNIT);
//              MapLayer.getMarkingPanel().updateMarkingPanel();
                MapLayer.getMarkingPanel().updateMarkingPanelFromUnit(this._targetUnit);
                this._changeEventMode();
            }
            else if (result === MapSequenceCommandResult.CANCEL) {
                MapLayer.getMarkingPanel().updateMarkingPanelFromUnit(this._targetUnit);	// 追加
                this.changeCycleMode(PlayerTurnMode.MAP);
            }

            return MoveResult.CONTINUE;
        }

        return alias5.call(this);
    };

    var alias6 = RepeatMoveFlowEntry.moveFlowEntry;
    RepeatMoveFlowEntry.moveFlowEntry = function () {
        var result = alias6.call(this);
        var unit = this._playerTurn.getTurnTargetUnit();
        if (result === MoveResult.END && ForcedWaitUnit === unit) {
            ForcedWaitUnit = null;
        }

        return result;
    };

	var alias7 = UnitMenuScreen._getUnitList;
	UnitMenuScreen._getUnitList= function(unit) {
		var list = alias7.call(this, unit);
		
		if (CurrentMap.getSearchState() !== SearchStateType.NOTSEARCH) {
			// 索敵マップで敵のステータスを見た場合、現在見える敵ユニットのみをリスト化して返す
			if( unit.getUnitType() === UnitType.ENEMY ) {
				var unit, x, y, index, i, obj;
				var size = list.getCount();
				var arr = [];
				
				for (i = 0; i < size; i++) {
					unit = list.getData(i);
					
					x = unit.getMapX();
					y = unit.getMapY();
					index = CurrentMap.getIndex(x, y);
					if (CurrentMap.isVisible(index, VisibleType)) {
						arr.push(unit);
					}
				}
				
				obj = StructureBuilder.buildDataList();
				obj.setDataArray(arr);
				
				return obj;
			}
		}
		
		return list;
	}


})();